import { InsightPolicy } from './InsightPolicy';
import { InsightMetric } from './InsightMetric';

export class InsightValidationService {
  static validate(metric: InsightMetric) {
    InsightPolicy.validateMetricIntegrity(metric);
  }
}\n