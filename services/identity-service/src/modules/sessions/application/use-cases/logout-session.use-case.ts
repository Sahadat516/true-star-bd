import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { SessionLoggedOutEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class LogoutSession {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async execute(sessionId: string, userId: string, correlationId: string): Promise<void> {
    await prisma.session.updateMany({
      where: { id: sessionId, userId, status: 'ACTIVE' },
      data: { status: 'LOGGED_OUT' }
    });

    this.eventEmitter.emit('session.logged_out', new SessionLoggedOutEvent(correlationId, sessionId));
  }

  async executeGlobal(userId: string, correlationId: string): Promise<void> {
    const activeSessions = await prisma.session.findMany({ where: { userId, status: 'ACTIVE' } });
    
    await prisma.session.updateMany({
      where: { userId, status: 'ACTIVE' },
      data: { status: 'REVOKED' }
    });

    for (const session of activeSessions) {
      this.eventEmitter.emit('session.revoked', new SessionLoggedOutEvent(correlationId, session.id));
    }
  }
}
