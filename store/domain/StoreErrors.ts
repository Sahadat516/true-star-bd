import { BaseError } from '../../seller/domain/SellerErrors';

export class StoreAlreadyExists extends BaseError { constructor() { super('STORE_ALREADY_EXISTS', 'Seller already has a store profile.'); } }
export class DuplicateStoreSlug extends BaseError { constructor() { super('DUPLICATE_STORE_SLUG', 'This store slug is already taken globally.'); } }
export class InvalidStoreState extends BaseError { constructor() { super('INVALID_STORE_STATE', 'Invalid state transition for the store.'); } }
export class SellerStoreLimitReached extends BaseError { constructor() { super('SELLER_STORE_LIMIT', 'Seller has reached the maximum allowed active stores.'); } }
export class StoreValidationFailed extends BaseError { constructor(reason: string) { super('STORE_VALIDATION_FAILED', `Store validation failed: ${reason}`); } }
