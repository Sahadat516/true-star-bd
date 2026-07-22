export interface StorageProvider {
  generatePresignedUploadUrl(key: string, mimeType: string, expiresIn: number): Promise<string>;
  generatePresignedDownloadUrl(key: string, expiresIn: number): Promise<string>;
  deleteFile(key: string): Promise<void>;
  verifyFileExists(key: string): Promise<boolean>;
}

export const STORAGE_PROVIDER = 'STORAGE_PROVIDER';
