import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { SessionCreatedEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class CreateSession {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async execute(
    userId: string, 
    deviceId: string | null, 
    familyId: string | null, 
    ipAddress: string, 
    userAgent: string, 
    correlationId: string
  ): Promise<any> {
    const absoluteTimeout = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 Days

    const session = await prisma.session.create({
      data: {
        userId,
        deviceId,
        familyId,
        ipAddress,
        userAgent,
        status: 'ACTIVE',
        expiresAt: absoluteTimeout
      }
    });

    this.eventEmitter.emit('session.created', new SessionCreatedEvent(correlationId, session.id, userId));
    return session;
  }
}
