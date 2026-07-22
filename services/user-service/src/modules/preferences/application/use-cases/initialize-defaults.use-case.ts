import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PreferencesInitializedEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class InitializeDefaults {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async execute(userId: string, correlationId: string) {
    let pref = await prisma.userPreferences.findUnique({ where: { userId } });
    if (!pref) throw new NotFoundException('Preferences collection not found');

    const defaultPayload = {
      theme: 'SYSTEM',
      language: 'en-US',
      notifications: {
        email: true,
        push: false
      }
    };

    const updated = await prisma.userPreferences.update({
      where: { userId },
      data: {
        version: { increment: 1 },
        audits: {
          create: { action: 'INITIALIZED_DEFAULTS', metadata: defaultPayload }
        }
      }
    });

    this.eventEmitter.emit('preferences.initialized', new PreferencesInitializedEvent(correlationId, userId, updated.id));
    return updated;
  }
}
