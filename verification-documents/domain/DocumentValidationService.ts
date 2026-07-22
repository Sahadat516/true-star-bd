import { DocumentPolicy, DocumentRetentionPolicy } from './DocumentPolicies';
import { DocumentCategory, DocumentMetadata, StorageReference } from './ValueObjects';
import { InvalidMimeType, InvalidDocumentCategory, StorageReferenceInvalid, RetentionPolicyViolation } from './DocumentErrors';

export class DocumentValidationService {
  constructor(
    private policy: DocumentPolicy,
    private retentionPolicy: DocumentRetentionPolicy
  ) {}

  public validateMetadata(meta: DocumentMetadata, category: DocumentCategory): void {
    if (!this.policy.isAllowedMimeType(meta.mimeType)) {
      throw new InvalidMimeType(meta.mimeType);
    }
    if (!this.policy.isAllowedSize(meta.fileSizeInBytes)) {
      throw new Error(`File size ${meta.fileSizeInBytes} exceeds limit.`);
    }
    if (!Object.values(DocumentCategory).includes(category)) {
      throw new InvalidDocumentCategory(category);
    }
  }

  public validateStorageRef(ref: StorageReference): void {
    if (!ref.bucket || !ref.key || !ref.provider) {
      throw new StorageReferenceInvalid();
    }
  }

  public validateArchive(category: DocumentCategory, createdAt: Date): void {
    if (!this.retentionPolicy.canArchive(category, createdAt)) {
      throw new RetentionPolicyViolation();
    }
  }
}
