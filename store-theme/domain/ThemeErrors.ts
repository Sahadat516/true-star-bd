import { BaseError } from '../../seller/domain/SellerErrors';

export class ThemeAlreadyExists extends BaseError { constructor() { super('THEME_EXISTS', 'An active theme already exists for this store.'); } }
export class DuplicateTheme extends BaseError { constructor() { super('DUPLICATE_THEME', 'This theme configuration is already active.'); } }
export class InvalidThemeToken extends BaseError { constructor(reason: string) { super('INVALID_TOKEN', `Invalid theme token: ${reason}`); } }
export class InvalidLayoutReference extends BaseError { constructor(reason: string) { super('INVALID_LAYOUT', `Invalid layout reference: ${reason}`); } }
export class ThemeValidationFailed extends BaseError { constructor(reason: string) { super('THEME_VALIDATION_FAILED', `Validation failed: ${reason}`); } }
