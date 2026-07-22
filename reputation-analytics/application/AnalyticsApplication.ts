import { AnalyticsAggregate } from '../domain/AnalyticsAggregate';
import { AnalyticsRepository } from '../repository/AnalyticsRepository';
import { AnalyticsProfile } from '../domain/AnalyticsProfile';
import { MetricsSnapshot } from '../domain/MetricsSnapshot';
import { AnalyticsLifecycle } from '../domain/AnalyticsLifecycle';
import { AnalyticsVersion } from '../domain/AnalyticsVersion';
import { AnalyticsId, SellerReference, SnapshotId } from '../domain/ValueObjects';
import { AnalyticsValidationService } from '../domain/AnalyticsValidationService';
import { AnalyticsPolicy } from '../domain/AnalyticsPolicy';
import { AnalyticsCreated, SnapshotUpdated, TrendCalculated, AnalyticsArchived, AnalyticsRestored } from '../domain/AnalyticsEvents';

export class AnalyticsApplication {
  constructor(private readonly repository: AnalyticsRepository) {}

  async createAnalyticsProfile(sellerId: string): Promise<AnalyticsAggregate> {
    const existing = await this.repository.findBySellerId(sellerId);
    if (existing) throw new Error("AnalyticsAlreadyExists");

    const profile = new AnalyticsProfile(new AnalyticsId('ana-' + Date.now()), new SellerReference(sellerId));
    const aggregate = new AnalyticsAggregate(profile, new AnalyticsLifecycle(), new AnalyticsVersion());
    
    await this.repository.save(aggregate);
    // emit AnalyticsCreated
    return aggregate;
  }

  async updateMetricsSnapshot(analyticsId: string, averageRating: number, reviewActivity: number, moderationStatistics: number): Promise<void> {
    const aggregate = await this.repository.findById(analyticsId);
    if (!aggregate) throw new Error("Analytics profile not found");

    const snapshot = new MetricsSnapshot(new SnapshotId('snap-' + Date.now()));
    snapshot.averageRating = averageRating;
    snapshot.reviewActivity = reviewActivity;
    snapshot.moderationStatistics = moderationStatistics;

    aggregate.updateMetricsSnapshot(snapshot);
    await this.repository.save(aggregate);
    // emit SnapshotUpdated
    // emit TrendCalculated
  }

  async getAnalytics(analyticsId: string): Promise<AnalyticsAggregate | null> {
    return await this.repository.findById(analyticsId);
  }

  async archiveAnalytics(analyticsId: string): Promise<void> {
    const aggregate = await this.repository.findById(analyticsId);
    if (!aggregate) throw new Error("Analytics profile not found");

    aggregate.archive();
    await this.repository.save(aggregate);
    // emit AnalyticsArchived
  }

  async restoreAnalytics(analyticsId: string): Promise<void> {
    const aggregate = await this.repository.findById(analyticsId);
    if (!aggregate) throw new Error("Analytics profile not found");

    aggregate.restore();
    await this.repository.save(aggregate);
    // emit AnalyticsRestored
  }

  async validateAnalytics(analyticsId: string): Promise<boolean> {
    const aggregate = await this.repository.findById(analyticsId);
    if (!aggregate || aggregate.snapshots.length === 0) return false;
    try {
      AnalyticsValidationService.validate(aggregate.snapshots[aggregate.snapshots.length - 1]);
      return true;
    } catch {
      return false;
    }
  }
}\n