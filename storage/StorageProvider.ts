/**
 * StorageProvider interface defining the strictly required abstraction layer
 * for physical file manipulation across local and cloud services (S3, GCS, Blob).
 */
export interface StorageProvider {
  /** Generates a presigned URL allowing direct, secure client-to-cloud upload. */
  generateUploadUrl(bucket: string, key: string, contentType: string): Promise<string>;
  
  /** Generates a temporary signed URL to securely download a file. */
  generateDownloadUrl(bucket: string, key: string): Promise<string>;
  
  /** Validates existence of a file without downloading it. */
  fileExists(bucket: string, key: string): Promise<boolean>;
  
  /** Moves an object to cold storage or deletes it depending on compliance. */
  archiveFile(bucket: string, key: string): Promise<void>;
}
