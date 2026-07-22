import { InsightSnapshot } from './InsightSnapshot';
export class TrendAnalyzer {
  static calculateRevenueTrend(snapshots: InsightSnapshot[]): string {
    if (snapshots.length < 2) return 'STABLE';
    const latest = snapshots[snapshots.length - 1].metric.revenueSummary;
    const previous = snapshots[snapshots.length - 2].metric.revenueSummary;
    if (latest > previous) return 'UPWARD';
    if (latest < previous) return 'DOWNWARD';
    return 'STABLE';
  }
}\n