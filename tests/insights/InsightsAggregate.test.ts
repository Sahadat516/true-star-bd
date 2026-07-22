import { InsightsAggregate } from '../../seller-insights/domain/InsightsAggregate';
import { InsightsProfile } from '../../seller-insights/domain/InsightsProfile';
import { InsightMetric } from '../../seller-insights/domain/InsightMetric';
import { InsightSnapshot } from '../../seller-insights/domain/InsightSnapshot';
import { InsightLifecycle } from '../../seller-insights/domain/InsightLifecycle';
import { InsightVersion } from '../../seller-insights/domain/InsightVersion';
import { TrendAnalyzer } from '../../seller-insights/domain/TrendAnalyzer';
import { InsightsId, SellerReference, MetricId, SnapshotId } from '../../seller-insights/domain/ValueObjects';
import { InvalidMetric, DuplicateSnapshot } from '../../seller-insights/domain/InsightErrors';

describe('InsightsAggregate', () => {
  it('should validate metric integrity', () => {
    const profile = new InsightsProfile(new InsightsId('1'), new SellerReference('sel1'));
    const metric = new InsightMetric(new MetricId('m1'));
    metric.salesSummary = -100; // Invalid
    
    expect(() => {
      new InsightsAggregate(profile, metric, new InsightLifecycle(), new InsightVersion());
    }).toThrow(InvalidMetric);
  });

  it('should calculate upward revenue trend correctly', () => {
    const metric1 = new InsightMetric(new MetricId('m1'));
    metric1.revenueSummary = 1000;
    const snap1 = new InsightSnapshot(new SnapshotId('s1'), metric1, new Date('2026-07-01'));
    
    const metric2 = new InsightMetric(new MetricId('m2'));
    metric2.revenueSummary = 1500;
    const snap2 = new InsightSnapshot(new SnapshotId('s2'), metric2, new Date('2026-07-02'));
    
    const trend = TrendAnalyzer.calculateRevenueTrend([snap1, snap2]);
    expect(trend).toBe('UPWARD');
  });

  it('should reject duplicate snapshots on the same day', () => {
    const profile = new InsightsProfile(new InsightsId('1'), new SellerReference('sel1'));
    const metric = new InsightMetric(new MetricId('m1'));
    const aggregate = new InsightsAggregate(profile, metric, new InsightLifecycle(), new InsightVersion());
    
    const snap = new InsightSnapshot(new SnapshotId('s1'), metric, new Date());
    aggregate.generateSnapshot(snap);
    
    const dupSnap = new InsightSnapshot(new SnapshotId('s2'), metric, new Date());
    expect(() => {
      aggregate.generateSnapshot(dupSnap);
    }).toThrow(DuplicateSnapshot);
  });
});\n