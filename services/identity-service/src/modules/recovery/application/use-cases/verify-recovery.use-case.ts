import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import * as crypto from 'crypto';
import { RecoveryVerifiedEvent, RecoveryRejectedEvent, RecoveryExpiredEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class VerifyRecovery {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async execute(rawToken: string, correlationId: string, context: { ipAddress: string; userAgent: string }): Promise<boolean> {
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

    const request = await prisma.recoveryRequest.findUnique({ where: { tokenHash } });
    
    // Standardize error to prevent enumeration of token validity
    const genericError = new UnauthorizedException('Invalid or expired recovery token');

    if (!request) {
      throw genericError;
    }

    await prisma.recoveryAttempt.create({
      data: {
        requestId: request.id,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
        isSuccessful: false, // Updated if success
      }
    });

    if (request.status !== 'REQUESTED') {
      this.eventEmitter.emit('recovery.rejected', new RecoveryRejectedEvent(correlationId, request.id, 'INVALID_STATUS'));
      throw genericError;
    }

    if (request.expiresAt < new Date()) {
      await prisma.recoveryRequest.update({ where: { id: request.id }, data: { status: 'EXPIRED' } });
      this.eventEmitter.emit('recovery.expired', new RecoveryExpiredEvent(correlationId, request.id));
      throw genericError;
    }

    // Token is valid!
    await prisma.recoveryRequest.update({
      where: { id: request.id },
      data: { status: 'VERIFIED', verifiedAt: new Date() }
    });

    // Update attempt
    await prisma.recoveryAttempt.updateMany({
      where: { requestId: request.id }, // Simplification for scaffold
      data: { isSuccessful: true }
    });

    this.eventEmitter.emit('recovery.verified', new RecoveryVerifiedEvent(correlationId, request.id));
    return true;
  }
}
