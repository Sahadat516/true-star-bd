import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ProfileUpdatedEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class UpdateProfile {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async execute(userId: string, updates: any, correlationId: string) {
    const existing = await prisma.userProfile.findUnique({ where: { id: userId } });
    if (!existing) throw new NotFoundException('Profile not found');

    const updated = await prisma.userProfile.update({
      where: { id: userId },
      data: {
        ...updates,
        audits: {
          create: { action: 'PROFILE_UPDATED' }
        }
      }
    });

    this.eventEmitter.emit('profile.updated', new ProfileUpdatedEvent(correlationId, userId, Object.keys(updates)));
    return updated;
  }
}
