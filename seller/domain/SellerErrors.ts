export class BaseError extends Error {
  constructor(public readonly code: string, message: string) {
    super(message);
    this.name = this.constructor.name;
  }
}

// Identity Errors
export class SellerAlreadyExists extends BaseError { constructor() { super('SELLER_EXISTS', 'A seller account already exists for this user.'); } }
export class UserNotEligible extends BaseError { constructor() { super('USER_NOT_ELIGIBLE', 'The user is not eligible to register a seller account.'); } }
export class IdentityNotFound extends BaseError { constructor() { super('IDENTITY_NOT_FOUND', 'User identity could not be verified.'); } }
export class OwnershipViolation extends BaseError { constructor() { super('OWNERSHIP_VIOLATION', 'Immutable ownership violation.'); } }
export class DuplicateSellerRegistration extends BaseError { constructor() { super('DUPLICATE_REGISTRATION', 'Duplicate registration attempt.'); } }

// Lifecycle Errors
export class InvalidSellerTransition extends BaseError { constructor(from: string, to: string) { super('INVALID_TRANSITION', `Invalid transition from ${from} to ${to}`); } }
export class SellerAlreadyActive extends BaseError { constructor() { super('ALREADY_ACTIVE', 'Seller is already active.'); } }
export class SellerAlreadyArchived extends BaseError { constructor() { super('ALREADY_ARCHIVED', 'Seller is already archived.'); } }
export class TransitionPolicyViolation extends BaseError { constructor(reason: string) { super('POLICY_VIOLATION', `Transition policy violation: ${reason}`); } }
export class LifecycleConflict extends BaseError { constructor() { super('LIFECYCLE_CONFLICT', 'Lifecycle version conflict detected.'); } }

// Status Management Errors
export class InvalidSellerStatus extends BaseError { constructor() { super('INVALID_STATUS', 'The operational status is invalid.'); } }
export class StatusConflict extends BaseError { constructor() { super('STATUS_CONFLICT', 'Conflicting operational flags or status changes with current lifecycle.'); } }
export class VisibilityPolicyViolation extends BaseError { constructor(reason: string) { super('VISIBILITY_VIOLATION', `Visibility policy violation: ${reason}`); } }
export class SellerUnavailable extends BaseError { constructor() { super('SELLER_UNAVAILABLE', 'The seller is currently unavailable operationally.'); } }
