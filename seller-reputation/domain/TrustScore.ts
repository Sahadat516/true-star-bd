import { TrustScoreId } from './ValueObjects';
export class TrustScore {
  constructor(
    public readonly id: TrustScoreId,
    public score: number,
    public readonly calculatedAt: Date,
    public readonly futureRatingReference?: string,
    public readonly futureReviewReference?: string,
    public readonly futureRiskSignals?: string[],
    public readonly futureAiScore?: number
  ) {}
}\n