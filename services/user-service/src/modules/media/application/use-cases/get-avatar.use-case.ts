import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { STORAGE_PROVIDER, StorageProvider } from '../../infrastructure/storage/storage.provider.interface';

const prisma = new PrismaClient();

@Injectable()
export class GetAvatar {
  constructor(@Inject(STORAGE_PROVIDER) private readonly storageProvider: StorageProvider) {}

  async execute(userId: string) {
    const avatar = await prisma.avatar.findUnique({
      where: { userId },
      include: { mediaAsset: true }
    });

    if (!avatar || avatar.mediaAsset.status !== 'AVAILABLE') {
      throw new NotFoundException('Avatar not found');
    }

    const downloadUrl = await this.storageProvider.generatePresignedDownloadUrl(avatar.mediaAsset.storageKey, 3600);
    return { ...avatar, downloadUrl };
  }
}
