import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PreferencesArchivedEvent, PreferencesRestoredEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class ManagePreferencesLifecycle {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async archive(userId: string, correlationId: string) {
    const pref = await prisma.userPreferences.findUnique({ where: { userId } });
    if (!pref) throw new NotFoundException('Preferences not found');

    const updated = await prisma.userPreferences.update({
      where: { userId },
      data: {
        status: 'ARCHIVED',
        audits: { create: { action: 'ARCHIVED' } }
      }
    });

    this.eventEmitter.emit('preferences.archived', new PreferencesArchivedEvent(correlationId, userId, pref.id));
    return updated;
  }

  async restore(userId: string, correlationId: string) {
    const pref = await prisma.userPreferences.findUnique({ where: { userId } });
    if (!pref) throw new NotFoundException('Preferences not found');

    const updated = await prisma.userPreferences.update({
      where: { userId },
      data: {
        status: 'ACTIVE',
        audits: { create: { action: 'RESTORED' } }
      }
    });

    this.eventEmitter.emit('preferences.restored', new PreferencesRestoredEvent(correlationId, userId, pref.id));
    return updated;
  }
}
