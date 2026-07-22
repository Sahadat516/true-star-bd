import { DocumentVersion, DocumentMetadata } from './ValueObjects';

export class DocumentHistory {
  constructor(
    public readonly id: string,
    public readonly documentId: string,
    public readonly version: DocumentVersion,
    public readonly previousMetadata: Partial<DocumentMetadata> | null,
    public readonly newMetadata: Partial<DocumentMetadata>,
    public readonly actor: string,
    public readonly traceId: string,
    public readonly timestamp: Date = new Date()
  ) {}
}
