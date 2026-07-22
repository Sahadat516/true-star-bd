import { BaseError } from '../../seller/domain/SellerErrors';

export class KycProfileAlreadyExists extends BaseError { constructor() { super('KYC_ALREADY_EXISTS', 'A KYC profile already exists for this seller.'); } }
export class InvalidNationality extends BaseError { constructor(code: string) { super('INVALID_NATIONALITY', `Invalid nationality or country code: ${code}`); } }
export class InvalidIdentityType extends BaseError { constructor(type: string) { super('INVALID_IDENTITY_TYPE', `Unsupported identity type: ${type}`); } }
export class DuplicateKycProfile extends BaseError { constructor() { super('DUPLICATE_KYC_PROFILE', 'Duplicate KYC profile detected.'); } }
export class ImmutableReferenceViolation extends BaseError { constructor(field: string) { super('IMMUTABLE_REFERENCE_VIOLATION', `Cannot modify immutable field: ${field}`); } }
