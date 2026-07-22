import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UserArchivedEvent, UserRestoredEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class ManageProfileLifecycle {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async archive(userId: string, correlationId: string) {
    const profile = await prisma.userProfile.findUnique({ where: { id: userId } });
    if (!profile) throw new NotFoundException('Profile not found');

    const updated = await prisma.userProfile.update({
      where: { id: userId },
      data: {
        status: 'ARCHIVED',
        archivedAt: new Date(),
        audits: {
          create: { action: 'PROFILE_ARCHIVED' }
        }
      }
    });

    this.eventEmitter.emit('profile.archived', new UserArchivedEvent(correlationId, userId));
    return updated;
  }

  async restore(userId: string, correlationId: string) {
    const profile = await prisma.userProfile.findUnique({ where: { id: userId } });
    if (!profile) throw new NotFoundException('Profile not found');

    const updated = await prisma.userProfile.update({
      where: { id: userId },
      data: {
        status: 'INCOMPLETE', // Revert to incomplete so they can trigger recalculation
        archivedAt: null,
        audits: {
          create: { action: 'PROFILE_RESTORED' }
        }
      }
    });

    this.eventEmitter.emit('profile.restored', new UserRestoredEvent(correlationId, userId));
    return updated;
  }
}
