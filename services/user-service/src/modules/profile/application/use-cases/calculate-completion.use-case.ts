import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ProfileCompletionChangedEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class CalculateProfileCompletion {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async execute(userId: string, correlationId: string) {
    const profile = await prisma.userProfile.findUnique({ where: { id: userId } });
    if (!profile) throw new NotFoundException('Profile not found');

    let score = 0;
    const requiredFields = ['firstName', 'lastName', 'bio', 'dateOfBirth', 'languageRef'];
    const totalFields = requiredFields.length;
    
    let filled = 0;
    requiredFields.forEach(field => {
      if ((profile as any)[field]) filled++;
    });

    score = Math.floor((filled / totalFields) * 100);

    if (score !== profile.completionScore) {
      const updated = await prisma.userProfile.update({
        where: { id: userId },
        data: { 
          completionScore: score,
          status: score === 100 ? 'ACTIVE' : (score > 0 ? 'INCOMPLETE' : 'DRAFT')
        }
      });
      this.eventEmitter.emit('profile.completion_changed', new ProfileCompletionChangedEvent(correlationId, userId, profile.completionScore, score));
      return updated;
    }
    
    return profile;
  }
}
