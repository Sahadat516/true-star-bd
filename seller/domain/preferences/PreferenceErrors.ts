import { BaseError } from '../SellerErrors';

export class SellerPreferencesNotFound extends BaseError { constructor() { super('PREFS_NOT_FOUND', 'Seller preferences profile not found.'); } }
export class InvalidSellerPreference extends BaseError { constructor(msg: string) { super('INVALID_PREF', `Invalid preference configuration: ${msg}`); } }
export class PreferenceValidationFailed extends BaseError { constructor(reason: string) { super('PREF_VALIDATION_FAILED', `Preference validation failed: ${reason}`); } }
export class DuplicatePreference extends BaseError { constructor(key: string) { super('DUPLICATE_PREF', `Duplicate preference key detected in payload: ${key}`); } }
export class ReservedPreferenceKey extends BaseError { constructor(key: string) { super('RESERVED_PREF_KEY', `Cannot modify reserved system key: ${key}`); } }
