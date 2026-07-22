import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UserCreatedEvent } from '../../../../shared/events/domain-events';
import { CreateUserDto } from '../../presentation/dto/users.dto';

const prisma = new PrismaClient();

@Injectable()
export class CreateUserDomain {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async execute(dto: CreateUserDto, correlationId: string) {
    const existing = await prisma.userProfile.findUnique({ where: { identityId: dto.identityId } });
    if (existing) {
      throw new ConflictException('User profile for this identity already exists.');
    }

    if (dto.username) {
      const existingUsername = await prisma.userProfile.findUnique({ where: { username: dto.username } });
      if (existingUsername) {
        throw new ConflictException('Username is already taken.');
      }
    }

    const user = await prisma.userProfile.create({
      data: {
        identityId: dto.identityId,
        displayName: dto.displayName,
        username: dto.username,
        status: 'ACTIVE',
        audits: {
          create: { action: 'CREATED' }
        }
      }
    });

    this.eventEmitter.emit('user.created', new UserCreatedEvent(correlationId, user.id, user.identityId));
    return user;
  }
}
