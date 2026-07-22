import { DocumentId, DocumentCategory, DocumentType, DocumentMetadata, StorageReference, Checksum, DocumentVersion } from './ValueObjects';
import { DocumentHistory } from './DocumentHistory';
import { DocumentValidationService } from './DocumentValidationService';
import { DocumentPolicy, DocumentRetentionPolicy } from './DocumentPolicies';
import { DocumentRegistered, DocumentUpdated, DocumentArchived, DocumentRestored, DocumentVersionChanged } from './DocumentEvents';
import { DomainEvent } from '../../seller/domain/SellerEvents';

export class VerificationDocumentAggregate {
  private _domainEvents: DomainEvent[] = [];
  public history: DocumentHistory[] = [];
  public deletedAt: Date | null = null;
  public createdAt: Date = new Date();

  private static validator = new DocumentValidationService(new DocumentPolicy(), new DocumentRetentionPolicy());

  constructor(
    public readonly id: DocumentId,
    public readonly uploaderId: string,
    public category: DocumentCategory,
    public type: DocumentType,
    public readonly storage: StorageReference,
    public readonly checksum: Checksum,
    public metadata: DocumentMetadata,
    public version: DocumentVersion = 1
  ) {}

  public get domainEvents(): ReadonlyArray<DomainEvent> { return this._domainEvents; }
  public clearEvents(): void { this._domainEvents = []; }
  private addEvent(event: DomainEvent): void { this._domainEvents.push(event); }

  public static register(
    id: DocumentId, 
    uploaderId: string, 
    category: DocumentCategory, 
    type: DocumentType, 
    storage: StorageReference, 
    checksum: Checksum, 
    metadata: DocumentMetadata, 
    actor: string, 
    traceId: string
  ): VerificationDocumentAggregate {
    this.validator.validateMetadata(metadata, category);
    this.validator.validateStorageRef(storage);
    
    const agg = new VerificationDocumentAggregate(id, uploaderId, category, type, storage, checksum, metadata);
    agg.recordHistory(null, metadata, actor, traceId);
    agg.addEvent(new DocumentRegistered(id));
    return agg;
  }

  public updateMetadata(newMetadata: DocumentMetadata, actor: string, traceId: string): void {
    VerificationDocumentAggregate.validator.validateMetadata(newMetadata, this.category);
    
    const oldMeta = this.metadata;
    this.metadata = newMetadata;
    this.version += 1;
    
    this.recordHistory(oldMeta, this.metadata, actor, traceId);
    this.addEvent(new DocumentUpdated(this.id, this.version));
    this.addEvent(new DocumentVersionChanged(this.id, this.version));
  }

  public archive(actor: string, traceId: string): void {
    VerificationDocumentAggregate.validator.validateArchive(this.category, this.createdAt);
    
    this.deletedAt = new Date();
    this.version += 1;
    this.recordHistory(this.metadata, this.metadata, actor, traceId);
    this.addEvent(new DocumentArchived(this.id));
    this.addEvent(new DocumentVersionChanged(this.id, this.version));
  }

  public restore(actor: string, traceId: string): void {
    this.deletedAt = null;
    this.version += 1;
    this.recordHistory(this.metadata, this.metadata, actor, traceId);
    this.addEvent(new DocumentRestored(this.id));
    this.addEvent(new DocumentVersionChanged(this.id, this.version));
  }

  private recordHistory(oldMeta: Partial<DocumentMetadata> | null, newMeta: Partial<DocumentMetadata>, actor: string, traceId: string): void {
    this.history.push(new DocumentHistory(
      Math.random().toString(36).substring(7),
      this.id,
      this.version,
      oldMeta,
      newMeta,
      actor,
      traceId,
      new Date()
    ));
  }
}
