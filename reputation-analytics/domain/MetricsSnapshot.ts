import { SnapshotId } from './ValueObjects';
export class MetricsSnapshot {
  public averageRating: number = 0;
  public ratingDistribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  public trustScoreTrend: string = 'STABLE';
  public reviewActivity: number = 0;
  public moderationStatistics: number = 0;
  public buyerSatisfactionMetrics: number = 0;
  public futureSentimentMetrics: string[] = [];
  public futureFraudCorrelation: string[] = [];
  public futureAISignals: string[] = [];
  public futurePredictiveMetrics: string[] = [];

  constructor(
    public readonly id: SnapshotId,
    public readonly timestamp: Date = new Date()
  ) {}
}\n