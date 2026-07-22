import { WeightReference } from './ValueObjects';
export class RatingWeight {
  constructor(
    public readonly reference: WeightReference,
    public readonly communicationWeight: number = 0.2,
    public readonly deliveryWeight: number = 0.3,
    public readonly productAccuracyWeight: number = 0.4,
    public readonly supportWeight: number = 0.1,
    public readonly futureVerifiedPurchaseWeight?: number,
    public readonly futureBuyerReputationWeight?: number,
    public readonly futureTimeDecay?: number,
    public readonly futureFraudWeight?: number
  ) {}
}\n