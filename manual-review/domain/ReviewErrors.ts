import { BaseError } from '../../seller/domain/SellerErrors';

export class ReviewerUnavailable extends BaseError { constructor() { super('REVIEWER_UNAVAILABLE', 'The assigned reviewer is unavailable.'); } }
export class InvalidAssignment extends BaseError { constructor() { super('INVALID_ASSIGNMENT', 'Assignment state is invalid for this operation.'); } }
export class DuplicateDecision extends BaseError { constructor() { super('DUPLICATE_DECISION', 'A decision has already been recorded for this case.'); } }
export class ReviewAlreadyCompleted extends BaseError { constructor() { super('REVIEW_COMPLETED', 'Cannot modify a completed review case.'); } }
