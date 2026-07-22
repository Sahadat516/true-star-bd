import { BaseError } from '../../seller/domain/SellerErrors';

export class BrandProfileAlreadyExists extends BaseError { constructor() { super('BRAND_EXISTS', 'A branding profile already exists for this store.'); } }
export class InvalidBrandAsset extends BaseError { constructor(reason: string) { super('INVALID_ASSET', `Invalid brand asset: ${reason}`); } }
export class DuplicateBrandAsset extends BaseError { constructor() { super('DUPLICATE_ASSET', 'Asset already exists in brand profile.'); } }
export class ReservedAssetViolation extends BaseError { constructor() { super('RESERVED_ASSET', 'Cannot modify or delete reserved system assets (e.g. Trust Badge).'); } }
export class BrandValidationFailed extends BaseError { constructor(reason: string) { super('BRAND_VALIDATION_FAILED', `Validation failed: ${reason}`); } }
