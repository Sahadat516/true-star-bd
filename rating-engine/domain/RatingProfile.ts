import { RatingId, RatingReference } from './ValueObjects';
export class RatingProfile {
  constructor(
    public readonly id: RatingId,
    public readonly transactionReference: RatingReference,
    public readonly raterId: string,
    public readonly sellerId: string
  ) {}
}\n