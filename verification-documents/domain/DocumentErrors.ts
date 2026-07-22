import { BaseError } from '../../seller/domain/SellerErrors';

export class InvalidMimeType extends BaseError { constructor(t: string) { super('INVALID_MIME_TYPE', `Unsupported MIME type: ${t}`); } }
export class InvalidDocumentCategory extends BaseError { constructor(c: string) { super('INVALID_DOC_CATEGORY', `Unsupported document category: ${c}`); } }
export class DuplicateDocument extends BaseError { constructor() { super('DUPLICATE_DOCUMENT', 'A document with this checksum already exists in the system.'); } }
export class StorageReferenceInvalid extends BaseError { constructor() { super('INVALID_STORAGE_REF', 'Storage reference validation failed.'); } }
export class RetentionPolicyViolation extends BaseError { constructor() { super('RETENTION_VIOLATION', 'Cannot archive/delete document before statutory retention period expires.'); } }
export class ImmutableStorageViolation extends BaseError { constructor() { super('IMMUTABLE_STORAGE', 'Storage reference is immutable once registered. Upload a new document instead.'); } }
