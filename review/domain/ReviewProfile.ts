import { ReviewId, VerifiedPurchaseReference, RatingReference } from './ValueObjects';
export class ReviewProfile {
  constructor(
    public readonly id: ReviewId,
    public readonly orderReference: VerifiedPurchaseReference,
    public readonly ratingReference: RatingReference,
    public readonly raterId: string,
    public readonly sellerId: string
  ) {}
}\n