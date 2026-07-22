import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AvatarDeletedEvent } from '../../../../shared/events/domain-events';
import { STORAGE_PROVIDER, StorageProvider } from '../../infrastructure/storage/storage.provider.interface';

const prisma = new PrismaClient();

@Injectable()
export class DeleteAvatar {
  constructor(
    @Inject(STORAGE_PROVIDER) private readonly storageProvider: StorageProvider,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async execute(userId: string, correlationId: string) {
    const avatar = await prisma.avatar.findUnique({
      where: { userId },
      include: { mediaAsset: true }
    });

    if (!avatar) throw new NotFoundException('Avatar not found');

    await this.storageProvider.deleteFile(avatar.mediaAsset.storageKey);

    await prisma.mediaAsset.update({
      where: { id: avatar.mediaAssetId },
      data: {
        status: 'DELETED',
        audits: { create: { action: 'DELETED' } }
      }
    });

    await prisma.avatar.delete({ where: { userId } });

    this.eventEmitter.emit('avatar.deleted', new AvatarDeletedEvent(correlationId, userId, avatar.mediaAssetId));
    return { success: true };
  }
}
