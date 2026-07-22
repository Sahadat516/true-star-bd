import { BaseError } from '../../seller/domain/SellerErrors';

export class BusinessProfileAlreadyExists extends BaseError { constructor() { super('BUSINESS_ALREADY_EXISTS', 'A business profile already exists.'); } }
export class InvalidBusinessType extends BaseError { constructor(t: string) { super('INVALID_BUSINESS_TYPE', `Invalid business type: ${t}`); } }
export class InvalidRegistrationReference extends BaseError { constructor() { super('INVALID_REG_REF', 'Registration reference validation failed.'); } }
export class DuplicateBusinessProfile extends BaseError { constructor() { super('DUPLICATE_BUSINESS', 'Duplicate business profile detected.'); } }
export class RepresentativeValidationFailed extends BaseError { constructor() { super('REP_VALIDATION_FAILED', 'Authorized representative validation failed.'); } }
export class ImmutableRegistrationViolation extends BaseError { constructor() { super('IMMUTABLE_REG', 'Cannot modify immutable registration data.'); } }
