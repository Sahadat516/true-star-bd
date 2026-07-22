import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import * as crypto from 'crypto';
import { RecoveryRequestedEvent, RecoveryEmailSentEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class RequestRecovery {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async execute(email: string, correlationId: string, context: { ipAddress: string; userAgent: string }): Promise<void> {
    const user = await prisma.user.findUnique({ where: { email } });
    
    // ENUMERATION RESISTANCE: Always return success even if user not found
    if (!user) {
      // Potentially log dummy attempt to audit logs for security team, but do not generate token.
      return; 
    }

    // Generate secure opaque token (48 bytes base64url)
    const rawToken = crypto.randomBytes(48).toString('base64url');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    // Invalidate existing pending requests for idempotency
    await prisma.recoveryRequest.updateMany({
      where: { userId: user.id, status: 'REQUESTED' },
      data: { status: 'CANCELLED' }
    });

    const request = await prisma.recoveryRequest.create({
      data: {
        userId: user.id,
        type: 'EMAIL',
        status: 'REQUESTED',
        tokenHash,
        expiresAt
      }
    });

    this.eventEmitter.emit('recovery.requested', new RecoveryRequestedEvent(correlationId, request.id, user.id, 'EMAIL'));
    
    // Mock sending email - In reality this calls an EmailProvider service
    // e.g., emailService.sendRecovery(email, rawToken);
    
    this.eventEmitter.emit('recovery.email_sent', new RecoveryEmailSentEvent(correlationId, request.id));
  }
}
