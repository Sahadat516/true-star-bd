import { InvalidMetricsSnapshot, BenchmarkReferenceInvalid } from './AnalyticsErrors';
import { MetricsSnapshot } from './MetricsSnapshot';
import { BenchmarkProfile } from './BenchmarkProfile';
export class AnalyticsPolicy {
  static validateSnapshotIntegrity(snapshot: MetricsSnapshot) {
    if (snapshot.averageRating < 0 || snapshot.averageRating > 5) {
      throw new InvalidMetricsSnapshot('Average rating must be between 0 and 5');
    }
    if (snapshot.reviewActivity < 0 || snapshot.moderationStatistics < 0) {
      throw new InvalidMetricsSnapshot('Metrics cannot be negative');
    }
  }

  static validateBenchmarkReference(benchmark: BenchmarkProfile | null) {
    if (!benchmark) {
      throw new BenchmarkReferenceInvalid('A valid benchmark profile is required.');
    }
  }
}\n