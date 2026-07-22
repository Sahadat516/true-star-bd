import { DocumentReferenceId } from './ValueObjects';

export class KycDocumentReference {
  constructor(
    public readonly documentId: DocumentReferenceId,
    public readonly documentType: string,
    public readonly uploadedAt: Date = new Date()
  ) {}
}
