import { VerificationDocumentAggregate } from '../../verification-documents/domain/VerificationDocumentAggregate';
import { DocumentCategory, StorageReference, Checksum, DocumentMetadata } from '../../verification-documents/domain/ValueObjects';
import { InvalidMimeType, RetentionPolicyViolation } from '../../verification-documents/domain/DocumentErrors';

describe('Verification Document Management Domain', () => {
  const storage = new StorageReference('bucket-1', 'path/to/file.pdf', 'AWS_S3');
  const checksum = new Checksum('abc123hash');
  const metadata: DocumentMetadata = {
    fileSizeInBytes: 1024,
    mimeType: 'application/pdf',
    fileName: 'passport.pdf',
    uploadedBy: 's1',
    isEncrypted: true
  };

  it('registers a document securely, validates MIME, and tracks metadata', () => {
    const agg = VerificationDocumentAggregate.register('d1', 's1', DocumentCategory.IdentityDocument, 'Passport', storage, checksum, metadata, 'actor', 'trace');
    expect(agg.version).toBe(1);
    expect(agg.storage.provider).toBe('AWS_S3');
    expect(agg.history.length).toBe(1);
  });

  it('rejects unsupported MIME types instantly', () => {
    const invalidMeta = { ...metadata, mimeType: 'application/x-msdownload' }; // Executables not allowed
    expect(() => VerificationDocumentAggregate.register('d1', 's1', DocumentCategory.IdentityDocument, 'Passport', storage, checksum, invalidMeta, 'actor', 'trace')).toThrow(InvalidMimeType);
  });

  it('enforces retention policies on document archiving', () => {
    const agg = VerificationDocumentAggregate.register('d1', 's1', DocumentCategory.TaxDocument, 'W9', storage, checksum, metadata, 'actor', 'trace');
    // Simulated creation time is 'now', which violates the 7-year statutory retention policy for TaxDocuments
    expect(() => agg.archive('actor', 'trace')).toThrow(RetentionPolicyViolation);
  });
});
