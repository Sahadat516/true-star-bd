import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PreferencesCreatedEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class CreatePreferences {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async execute(userId: string, correlationId: string) {
    const user = await prisma.userProfile.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User profile not found');

    const existing = await prisma.userPreferences.findUnique({ where: { userId } });
    if (existing) {
      throw new ConflictException('Preferences for this user already exist.');
    }

    const preferences = await prisma.userPreferences.create({
      data: {
        userId,

        audits: {
          create: { action: 'CREATED' }
        }
      }
    });

    this.eventEmitter.emit('preferences.created', new PreferencesCreatedEvent(correlationId, userId, preferences.id));
    return preferences;
  }
}
