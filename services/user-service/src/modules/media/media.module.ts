import { Module } from '@nestjs/common';
import { MediaController } from './presentation/media.controller';
import { InitiateAvatarUpload } from './application/use-cases/initiate-avatar-upload.use-case';
import { CompleteAvatarUpload } from './application/use-cases/complete-avatar-upload.use-case';
import { GetAvatar } from './application/use-cases/get-avatar.use-case';
import { DeleteAvatar } from './application/use-cases/delete-avatar.use-case';
import { STORAGE_PROVIDER } from './infrastructure/storage/storage.provider.interface';
import { LocalStorageProvider } from './infrastructure/storage/local.storage.provider';
import { S3StorageProvider } from './infrastructure/storage/s3.storage.provider';

// Configurable Storage Selection (e.g. via process.env.STORAGE_DRIVER)
const storageProvider = {
  provide: STORAGE_PROVIDER,
  useClass: process.env.STORAGE_DRIVER === 's3' ? S3StorageProvider : LocalStorageProvider,
};

@Module({
  controllers: [MediaController],
  providers: [
    storageProvider,
    InitiateAvatarUpload,
    CompleteAvatarUpload,
    GetAvatar,
    DeleteAvatar
  ],
})
export class MediaModule {}
