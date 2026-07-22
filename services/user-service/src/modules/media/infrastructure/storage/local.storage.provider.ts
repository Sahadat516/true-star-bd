import { Injectable } from '@nestjs/common';
import { StorageProvider } from './storage.provider.interface';

@Injectable()
export class LocalStorageProvider implements StorageProvider {
  async generatePresignedUploadUrl(key: string, mimeType: string, expiresIn: number): Promise<string> {
    return `http://localhost:3001/local-storage/upload?key=${key}`;
  }

  async generatePresignedDownloadUrl(key: string, expiresIn: number): Promise<string> {
    return `http://localhost:3001/local-storage/download?key=${key}`;
  }

  async deleteFile(key: string): Promise<void> {
    console.log(`Deleted local file: ${key}`);
  }

  async verifyFileExists(key: string): Promise<boolean> {
    return true; // Mocked
  }
}
