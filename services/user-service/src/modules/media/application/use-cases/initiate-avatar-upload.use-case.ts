import { Injectable, Inject, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import * as crypto from 'crypto';
import { AvatarUploadStartedEvent } from '../../../../shared/events/domain-events';
import { STORAGE_PROVIDER, StorageProvider } from '../../infrastructure/storage/storage.provider.interface';
import { InitiateUploadDto } from '../../presentation/dto/media.dto';

const prisma = new PrismaClient();
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

@Injectable()
export class InitiateAvatarUpload {
  constructor(
    @Inject(STORAGE_PROVIDER) private readonly storageProvider: StorageProvider,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async execute(dto: InitiateUploadDto, correlationId: string) {
    if (!ALLOWED_MIME_TYPES.includes(dto.mimeType)) {
      throw new BadRequestException('Invalid MIME type');
    }
    if (dto.fileSize > MAX_FILE_SIZE) {
      throw new BadRequestException('File exceeds maximum allowed size of 5MB');
    }

    const user = await prisma.userProfile.findUnique({ where: { id: dto.userId } });
    if (!user) throw new NotFoundException('User profile not found');

    const storageKey = `avatars/${dto.userId}/${crypto.randomBytes(16).toString('hex')}`;
    
    const mediaAsset = await prisma.mediaAsset.create({
      data: {
        storageKey,
        mimeType: dto.mimeType,
        fileSize: dto.fileSize,
        ownerId: dto.userId,
        status: 'PENDING_UPLOAD',
        audits: {
          create: { action: 'UPLOAD_INITIATED' }
        }
      }
    });

    const uploadUrl = await this.storageProvider.generatePresignedUploadUrl(storageKey, dto.mimeType, 3600);

    this.eventEmitter.emit('avatar.upload_started', new AvatarUploadStartedEvent(correlationId, dto.userId, mediaAsset.id));
    
    return { uploadUrl, mediaAssetId: mediaAsset.id, storageKey };
  }
}
