import { AnalyticsAggregate } from '../../reputation-analytics/domain/AnalyticsAggregate';
import { AnalyticsProfile } from '../../reputation-analytics/domain/AnalyticsProfile';
import { MetricsSnapshot } from '../../reputation-analytics/domain/MetricsSnapshot';
import { AnalyticsLifecycle } from '../../reputation-analytics/domain/AnalyticsLifecycle';
import { AnalyticsVersion } from '../../reputation-analytics/domain/AnalyticsVersion';
import { AnalyticsId, SellerReference, SnapshotId } from '../../reputation-analytics/domain/ValueObjects';
import { InvalidMetricsSnapshot } from '../../reputation-analytics/domain/AnalyticsErrors';

describe('AnalyticsAggregate', () => {
  it('should validate snapshot on update', () => {
    const profile = new AnalyticsProfile(new AnalyticsId('1'), new SellerReference('s1'));
    const aggregate = new AnalyticsAggregate(profile, new AnalyticsLifecycle(), new AnalyticsVersion());
    
    const snap = new MetricsSnapshot(new SnapshotId('snap1'));
    snap.averageRating = 10; // Invalid
    
    expect(() => {
      aggregate.updateMetricsSnapshot(snap);
    }).toThrow(InvalidMetricsSnapshot);
  });

  it('should automatically calculate trend on snapshot update', () => {
    const profile = new AnalyticsProfile(new AnalyticsId('1'), new SellerReference('s1'));
    const aggregate = new AnalyticsAggregate(profile, new AnalyticsLifecycle(), new AnalyticsVersion());
    
    const snap1 = new MetricsSnapshot(new SnapshotId('snap1'));
    snap1.averageRating = 4.0;
    aggregate.updateMetricsSnapshot(snap1);
    
    expect(aggregate.trends[0].description).toBe('STABLE');
    
    const snap2 = new MetricsSnapshot(new SnapshotId('snap2'));
    snap2.averageRating = 4.5;
    aggregate.updateMetricsSnapshot(snap2);
    
    expect(aggregate.trends[1].description).toBe('UPWARD');
  });
});\n