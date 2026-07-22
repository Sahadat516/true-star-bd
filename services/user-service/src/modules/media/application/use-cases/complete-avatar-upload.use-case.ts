import { Injectable, Inject, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AvatarUploadedEvent, MediaAvailableEvent } from '../../../../shared/events/domain-events';
import { STORAGE_PROVIDER, StorageProvider } from '../../infrastructure/storage/storage.provider.interface';
import { CompleteUploadDto } from '../../presentation/dto/media.dto';

const prisma = new PrismaClient();

@Injectable()
export class CompleteAvatarUpload {
  constructor(
    @Inject(STORAGE_PROVIDER) private readonly storageProvider: StorageProvider,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async execute(userId: string, mediaAssetId: string, dto: CompleteUploadDto, correlationId: string) {
    const asset = await prisma.mediaAsset.findUnique({ where: { id: mediaAssetId } });
    if (!asset || asset.ownerId !== userId) throw new NotFoundException('Media asset not found');

    const exists = await this.storageProvider.verifyFileExists(asset.storageKey);
    if (!exists) throw new BadRequestException('File not found in storage provider');

    // Transact: update asset, delete old avatar if exists, link new avatar
    const updated = await prisma.$transaction(async (tx) => {
      await tx.mediaAsset.update({
        where: { id: mediaAssetId },
        data: {
          status: 'AVAILABLE',
          hashDigest: dto.hashDigest,
          audits: { create: { action: 'UPLOAD_COMPLETED' } }
        }
      });

      const existingAvatar = await tx.avatar.findUnique({ where: { userId } });
      if (existingAvatar) {
        await tx.avatar.delete({ where: { userId } });
      }

      const avatar = await tx.avatar.create({
        data: {
          userId,
          mediaAssetId,
          isPrimary: true
        }
      });
      return avatar;
    });

    this.eventEmitter.emit('media.available', new MediaAvailableEvent(correlationId, mediaAssetId));
    this.eventEmitter.emit('avatar.uploaded', new AvatarUploadedEvent(correlationId, userId, mediaAssetId));
    
    return updated;
  }
}
