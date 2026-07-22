import { InsightsProfile } from './InsightsProfile';
import { InsightMetric } from './InsightMetric';
import { InsightSnapshot } from './InsightSnapshot';
import { InsightReport } from './InsightReport';
import { InsightLifecycle } from './InsightLifecycle';
import { InsightVersion } from './InsightVersion';
import { TrendAnalyzer } from './TrendAnalyzer';
import { RecommendationPlaceholder } from './RecommendationPlaceholder';
import { InsightPolicy } from './InsightPolicy';
import { InsightValidationService } from './InsightValidationService';

export class InsightsAggregate {
  public snapshots: InsightSnapshot[] = [];
  public reports: InsightReport[] = [];
  public recommendations = new RecommendationPlaceholder();

  constructor(
    public readonly profile: InsightsProfile,
    public currentMetric: InsightMetric,
    public lifecycle: InsightLifecycle,
    public version: InsightVersion
  ) {
    InsightValidationService.validate(this.currentMetric);
  }

  generateSnapshot(snapshot: InsightSnapshot) {
    InsightValidationService.validate(snapshot.metric);
    InsightPolicy.preventDuplicateSnapshot(this.snapshots, snapshot.timestamp);
    this.snapshots.push(snapshot);
    this.currentMetric = snapshot.metric;
    this.version.increment();
  }

  generateReport(report: InsightReport) {
    this.reports.push(report);
    this.version.increment();
  }

  archive() {
    this.lifecycle.archive();
    this.version.increment();
  }

  restore() {
    this.lifecycle.restore();
    this.version.increment();
  }
}\n