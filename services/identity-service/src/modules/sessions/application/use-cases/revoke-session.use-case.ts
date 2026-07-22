import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { SessionRevokedEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class RevokeSession {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async execute(sessionId: string, userId: string, correlationId: string): Promise<void> {
    const session = await prisma.session.findUnique({ where: { id: sessionId, userId } });
    
    if (!session || session.status !== 'ACTIVE') {
      throw new NotFoundException('Active session not found');
    }

    await prisma.session.update({
      where: { id: sessionId },
      data: { status: 'REVOKED' }
    });

    this.eventEmitter.emit('session.revoked', new SessionRevokedEvent(correlationId, sessionId));
    
    // In production, this event would trigger the Tokens engine to Revoke the associated TokenFamily
  }
}
