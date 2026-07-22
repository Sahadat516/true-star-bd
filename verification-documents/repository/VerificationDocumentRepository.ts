import { VerificationDocumentAggregate } from '../domain/VerificationDocumentAggregate';
import { DocumentId, HashValue } from '../domain/ValueObjects';

export interface VerificationDocumentRepository {
  create(aggregate: VerificationDocumentAggregate): Promise<void>;
  update(aggregate: VerificationDocumentAggregate): Promise<void>;
  findById(id: DocumentId): Promise<VerificationDocumentAggregate | null>;
  existsByChecksum(hash: HashValue): Promise<boolean>;
}
