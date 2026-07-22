export class DuplicateTransactionRating extends Error { constructor(message: string) { super(message); this.name = "DuplicateTransactionRating"; } }
export class InvalidRatingValue extends Error { constructor(message: string) { super(message); this.name = "InvalidRatingValue"; } }
export class InvalidWeightConfiguration extends Error { constructor(message: string) { super(message); this.name = "InvalidWeightConfiguration"; } }
export class RatingValidationFailed extends Error { constructor(message: string) { super(message); this.name = "RatingValidationFailed"; } }
export class RatingAlreadyArchived extends Error { constructor(message: string) { super(message); this.name = "RatingAlreadyArchived"; } }\n