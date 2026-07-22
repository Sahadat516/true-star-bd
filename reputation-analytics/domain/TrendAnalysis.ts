import { TrendReference } from './ValueObjects';
import { MetricsSnapshot } from './MetricsSnapshot';
export class TrendAnalysis {
  constructor(
    public readonly reference: TrendReference,
    public description: string,
    public timestamp: Date = new Date()
  ) {}

  static calculateFromSnapshots(snapshots: MetricsSnapshot[]): string {
    if (snapshots.length < 2) return 'STABLE';
    const current = snapshots[snapshots.length - 1].averageRating;
    const previous = snapshots[snapshots.length - 2].averageRating;
    if (current > previous) return 'UPWARD';
    if (current < previous) return 'DOWNWARD';
    return 'STABLE';
  }
}\n