import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PasskeyDeletedEvent, PasskeyRenamedEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class ManagePasskeys {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async list(userId: string): Promise<any[]> {
    return prisma.passkeyCredential.findMany({
      where: { userId, status: 'ACTIVE' },
      select: { id: true, name: true, deviceType: true, backedUp: true, createdAt: true, lastUsedAt: true }
    });
  }

  async rename(userId: string, passkeyId: string, name: string, correlationId: string): Promise<void> {
    const passkey = await prisma.passkeyCredential.findFirst({ where: { id: passkeyId, userId } });
    if (!passkey) throw new NotFoundException();

    await prisma.passkeyCredential.update({
      where: { id: passkeyId },
      data: { name }
    });
    
    this.eventEmitter.emit('passkey.renamed', new PasskeyRenamedEvent(correlationId, userId, passkeyId));
  }

  async delete(userId: string, passkeyId: string, correlationId: string): Promise<void> {
    const passkey = await prisma.passkeyCredential.findFirst({ where: { id: passkeyId, userId } });
    if (!passkey) throw new NotFoundException();

    await prisma.passkeyCredential.update({
      where: { id: passkeyId },
      data: { status: 'DELETED' } // Soft delete
    });
    
    this.eventEmitter.emit('passkey.deleted', new PasskeyDeletedEvent(correlationId, userId, passkeyId));
  }
}
