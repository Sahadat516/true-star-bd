import { AnalyticsPolicy } from './AnalyticsPolicy';
import { MetricsSnapshot } from './MetricsSnapshot';
export class AnalyticsValidationService {
  static validate(snapshot: MetricsSnapshot) {
    AnalyticsPolicy.validateSnapshotIntegrity(snapshot);
  }
}\n