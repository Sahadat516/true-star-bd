import { BaseError } from '../SellerErrors';

export class SellerSettingsNotFound extends BaseError { constructor() { super('SETTINGS_NOT_FOUND', 'Seller settings profile not found.'); } }
export class InvalidSellerSettings extends BaseError { constructor(msg: string) { super('INVALID_SETTINGS', `Invalid settings configuration: ${msg}`); } }
export class SettingsValidationFailed extends BaseError { constructor(reason: string) { super('SETTINGS_VALIDATION_FAILED', `Settings validation failed: ${reason}`); } }
export class DuplicateSettingKey extends BaseError { constructor(key: string) { super('DUPLICATE_SETTING', `Duplicate setting key detected in payload: ${key}`); } }
export class ReservedSettingViolation extends BaseError { constructor(key: string) { super('RESERVED_SETTING_VIOLATION', `Cannot modify immutable reserved system key: ${key}`); } }
