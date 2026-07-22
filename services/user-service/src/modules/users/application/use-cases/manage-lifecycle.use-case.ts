import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UserArchivedEvent, UserRestoredEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class ManageUserLifecycle {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async archiveUser(id: string, correlationId: string) {
    const user = await prisma.userProfile.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    if (user.status === 'ARCHIVED') return user;

    const updated = await prisma.userProfile.update({
      where: { id },
      data: {
        status: 'ARCHIVED',
        archivedAt: new Date(),
        audits: {
          create: { action: 'ARCHIVED' }
        }
      }
    });

    this.eventEmitter.emit('user.archived', new UserArchivedEvent(correlationId, user.id));
    return updated;
  }

  async restoreUser(id: string, correlationId: string) {
    const user = await prisma.userProfile.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    if (user.status === 'ACTIVE') return user;
    if (user.status === 'DELETED') throw new BadRequestException('Cannot restore a hard-deleted user');

    const updated = await prisma.userProfile.update({
      where: { id },
      data: {
        status: 'ACTIVE',
        archivedAt: null,
        audits: {
          create: { action: 'RESTORED' }
        }
      }
    });

    this.eventEmitter.emit('user.restored', new UserRestoredEvent(correlationId, user.id));
    return updated;
  }
}
