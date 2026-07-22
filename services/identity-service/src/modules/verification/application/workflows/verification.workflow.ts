import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PrismaClient } from '@prisma/client';
import { TokenService } from '../../domain/services/token.service';
import { 
  VerificationRequestedEvent, 
  VerificationSentEvent, 
  VerificationCompletedEvent, 
  VerificationFailedEvent 
} from '../../../../shared/events/domain-events';

const prisma = new PrismaClient(); // Inject PrismaService in production

export interface RequestVerificationDto {
  userId: string;
  email: string;
}

export interface VerifyTokenDto {
  userId: string;
  token: string;
  ipAddress?: string;
  userAgent?: string;
}

@Injectable()
export class VerificationWorkflow {
  constructor(
    private readonly tokenService: TokenService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async requestEmailVerification(dto: RequestVerificationDto, correlationId: string): Promise<void> {
    // 1. Idempotency & Rate Limit: Check if a PENDING or SENT request already exists within TTL
    const existing = await prisma.verificationRequest.findFirst({
      where: {
        userId: dto.userId,
        target: dto.email,
        type: 'EMAIL',
        status: { in: ['PENDING', 'SENT'] },
        expiresAt: { gt: new Date() }
      }
    });

    if (existing) {
      // Re-send logic could go here or we just throw rate limit
      throw new ConflictException('A valid verification request is already pending.');
    }

    // 2. Generate cryptographically secure token
    const rawToken = this.tokenService.generateSecureToken();
    const tokenHash = this.tokenService.hashToken(rawToken);

    // 3. Set expiration (e.g., 24 hours)
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    // 4. Store Request
    const request = await prisma.verificationRequest.create({
      data: {
        userId: dto.userId,
        target: dto.email,
        type: 'EMAIL',
        status: 'PENDING',
        tokenHash,
        expiresAt,
      }
    });

    // 5. Emit Event (Listeners will handle IEmailProvider invocation)
    this.eventEmitter.emit('verification.sent', new VerificationSentEvent(correlationId, request.id));
    
    // NOTE: In production, passing rawToken in the event payload or injecting EmailProvider here.
    // For separation of concerns, we assume an EmailEvent handler manages the dispatch.
  }

  async verifyEmailToken(dto: VerifyTokenDto, correlationId: string): Promise<boolean> {
    const request = await prisma.verificationRequest.findFirst({
      where: {
        userId: dto.userId,
        type: 'EMAIL',
        status: { in: ['PENDING', 'SENT'] }
      },
      orderBy: { createdAt: 'desc' }
    });

    if (!request) {
      throw new NotFoundException('No pending verification request found.');
    }

    // Record attempt
    const attempt = await prisma.verificationAttempt.create({
      data: {
        requestId: request.id,
        ipAddress: dto.ipAddress,
        userAgent: dto.userAgent,
        isSuccessful: false, // Default to false
      }
    });

    // Check expiration
    if (new Date() > request.expiresAt) {
      await prisma.verificationRequest.update({ where: { id: request.id }, data: { status: 'EXPIRED' } });
      this.eventEmitter.emit('verification.failed', new VerificationFailedEvent(correlationId, request.id, 'EXPIRED'));
      throw new BadRequestException('Verification token has expired.');
    }

    // Constant-time comparison
    const isValid = this.tokenService.verifyToken(dto.token, request.tokenHash);

    if (!isValid) {
      this.eventEmitter.emit('verification.failed', new VerificationFailedEvent(correlationId, request.id, 'INVALID_TOKEN'));
      // Prevent enumeration/brute force by checking attempt counts in a real scenario
      throw new BadRequestException('Invalid verification token.');
    }

    // Success Transaction
    await prisma.$transaction(async (tx) => {
      await tx.verificationAttempt.update({
        where: { id: attempt.id },
        data: { isSuccessful: true }
      });

      await tx.verificationRequest.update({
        where: { id: request.id },
        data: { status: 'VERIFIED', verifiedAt: new Date() }
      });

      // Update User state
      await tx.user.update({
        where: { id: dto.userId },
        data: { isActive: true } // Activated upon email verification
      });

      // Audit Log
      await tx.auditEvent.create({
        data: { actorId: dto.userId, action: 'VERIFY_EMAIL', resource: 'USER', status: 'SUCCESS' }
      });
    });

    this.eventEmitter.emit('verification.completed', new VerificationCompletedEvent(correlationId, dto.userId, request.target));

    return true;
  }
}
