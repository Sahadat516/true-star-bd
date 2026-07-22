import { VerificationDocumentRepository } from '../repository/VerificationDocumentRepository';
import { VerificationDocumentAggregate } from '../domain/VerificationDocumentAggregate';
import { DocumentCategory, DocumentType, DocumentMetadata, StorageReference, Checksum } from '../domain/ValueObjects';
import { DuplicateDocument } from '../domain/DocumentErrors';

const generateId = () => Math.random().toString(36).substring(7);

export class RegisterDocument {
  constructor(private repo: VerificationDocumentRepository) {}
  
  async execute(uploaderId: string, category: DocumentCategory, type: DocumentType, storage: StorageReference, checksum: Checksum, metadata: DocumentMetadata, actor: string, traceId: string): Promise<void> {
    const isDuplicate = await this.repo.existsByChecksum(checksum.hash);
    if (isDuplicate) throw new DuplicateDocument();
    
    const agg = VerificationDocumentAggregate.register(generateId(), uploaderId, category, type, storage, checksum, metadata, actor, traceId);
    await this.repo.create(agg);
  }
}
