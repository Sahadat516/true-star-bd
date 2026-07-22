import { BaseError } from '../../seller/domain/SellerErrors';

export class SeoProfileAlreadyExists extends BaseError { constructor() { super('SEO_EXISTS', 'An SEO profile already exists for this store.'); } }
export class DuplicateCanonicalUrl extends BaseError { constructor() { super('DUPLICATE_CANONICAL', 'This canonical URL is already claimed globally.'); } }
export class InvalidStructuredData extends BaseError { constructor() { super('INVALID_SCHEMA', 'Invalid structured data reference.'); } }
export class SeoValidationFailed extends BaseError { constructor(reason: string) { super('SEO_VALIDATION_FAILED', `Validation failed: ${reason}`); } }
export class ReservedMetadataViolation extends BaseError { constructor() { super('RESERVED_METADATA', 'Cannot modify reserved system SEO tags.'); } }
