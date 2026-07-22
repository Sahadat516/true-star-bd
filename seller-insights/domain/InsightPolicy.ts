import { InvalidMetric, DuplicateSnapshot, InsightsAlreadyExists } from './InsightErrors';
import { InsightMetric } from './InsightMetric';
import { InsightSnapshot } from './InsightSnapshot';

export class InsightPolicy {
  static validateOneProfilePerSeller(existingCount: number) {
    if (existingCount > 0) {
      throw new InsightsAlreadyExists('Seller already has an insights profile.');
    }
  }

  static validateMetricIntegrity(metric: InsightMetric) {
    if (metric.salesSummary < 0 || metric.revenueSummary < 0) {
      throw new InvalidMetric('Sales and revenue cannot be negative.');
    }
    if (metric.storeHealthScore < 0 || metric.storeHealthScore > 100) {
      throw new InvalidMetric('Store health score must be between 0 and 100.');
    }
  }

  static preventDuplicateSnapshot(snapshots: InsightSnapshot[], newTimestamp: Date) {
    const existing = snapshots.find(s => s.timestamp.toDateString() === newTimestamp.toDateString());
    if (existing) {
      throw new DuplicateSnapshot('A snapshot already exists for this date.');
    }
  }
}\n