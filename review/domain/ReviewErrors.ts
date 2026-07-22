export class DuplicateReview extends Error { constructor(message: string) { super(message); this.name = "DuplicateReview"; } }
export class InvalidReviewContent extends Error { constructor(message: string) { super(message); this.name = "InvalidReviewContent"; } }
export class InvalidSellerReply extends Error { constructor(message: string) { super(message); this.name = "InvalidSellerReply"; } }
export class ReviewValidationFailed extends Error { constructor(message: string) { super(message); this.name = "ReviewValidationFailed"; } }\n