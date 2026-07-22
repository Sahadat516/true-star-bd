import { AnalyticsProfile } from './AnalyticsProfile';
import { MetricsSnapshot } from './MetricsSnapshot';
import { TrendAnalysis } from './TrendAnalysis';
import { BenchmarkProfile } from './BenchmarkProfile';
import { AnalyticsLifecycle } from './AnalyticsLifecycle';
import { AnalyticsVersion } from './AnalyticsVersion';
import { AnalyticsValidationService } from './AnalyticsValidationService';
import { TrendReference } from './ValueObjects';

export class AnalyticsAggregate {
  public snapshots: MetricsSnapshot[] = [];
  public trends: TrendAnalysis[] = [];

  constructor(
    public readonly profile: AnalyticsProfile,
    public lifecycle: AnalyticsLifecycle,
    public version: AnalyticsVersion,
    public benchmark?: BenchmarkProfile
  ) {}

  updateMetricsSnapshot(snapshot: MetricsSnapshot) {
    AnalyticsValidationService.validate(snapshot);
    this.snapshots.push(snapshot);
    
    // Auto-calculate trend
    const trendValue = TrendAnalysis.calculateFromSnapshots(this.snapshots);
    const trend = new TrendAnalysis(new TrendReference('trend-' + Date.now()), trendValue);
    this.trends.push(trend);
    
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