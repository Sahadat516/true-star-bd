import { InsightsAggregate } from '../domain/InsightsAggregate';
import { InsightsRepository } from '../repository/InsightsRepository';
import { InsightsProfile } from '../domain/InsightsProfile';
import { InsightMetric } from '../domain/InsightMetric';
import { InsightSnapshot } from '../domain/InsightSnapshot';
import { InsightReport } from '../domain/InsightReport';
import { InsightLifecycle } from '../domain/InsightLifecycle';
import { InsightVersion } from '../domain/InsightVersion';
import { InsightPolicy } from '../domain/InsightPolicy';
import { InsightsId, SellerReference, MetricId, SnapshotId, ReportId } from '../domain/ValueObjects';
import { InsightsCreated, SnapshotGenerated, ReportGenerated, InsightsArchived, InsightsRestored } from '../domain/InsightEvents';

export class InsightsApplication {
  constructor(private readonly repository: InsightsRepository) {}

  async createInsightsProfile(sellerId: string): Promise<InsightsAggregate> {
    const existing = await this.repository.countBySellerId(sellerId);
    InsightPolicy.validateOneProfilePerSeller(existing);

    const profile = new InsightsProfile(new InsightsId('ins-' + Date.now()), new SellerReference(sellerId));
    const metric = new InsightMetric(new MetricId('met-' + Date.now()));
    
    const aggregate = new InsightsAggregate(
      profile, metric, new InsightLifecycle(), new InsightVersion()
    );

    await this.repository.save(aggregate);
    // emit InsightsCreated
    return aggregate;
  }

  async generateSnapshot(insightsId: string, metricData: any): Promise<void> {
    const aggregate = await this.repository.findById(insightsId);
    if (!aggregate) throw new Error("Insights profile not found");

    const metric = new InsightMetric(new MetricId('met-' + Date.now()));
    metric.salesSummary = metricData.salesSummary || 0;
    metric.revenueSummary = metricData.revenueSummary || 0;
    metric.storeHealthScore = metricData.storeHealthScore || 0;

    const snapshot = new InsightSnapshot(new SnapshotId('snap-' + Date.now()), metric);
    aggregate.generateSnapshot(snapshot);
    
    await this.repository.save(aggregate);
    // emit SnapshotGenerated
  }

  async generateReport(insightsId: string, title: string, summary: string): Promise<void> {
    const aggregate = await this.repository.findById(insightsId);
    if (!aggregate) throw new Error("Insights profile not found");

    const report = new InsightReport(new ReportId('rep-' + Date.now()), title, summary);
    aggregate.generateReport(report);

    await this.repository.save(aggregate);
    // emit ReportGenerated
  }

  async archiveInsights(insightsId: string): Promise<void> {
    const aggregate = await this.repository.findById(insightsId);
    if (!aggregate) throw new Error("Insights profile not found");

    aggregate.archive();
    await this.repository.save(aggregate);
    // emit InsightsArchived
  }

  async restoreInsights(insightsId: string): Promise<void> {
    const aggregate = await this.repository.findById(insightsId);
    if (!aggregate) throw new Error("Insights profile not found");

    aggregate.restore();
    await this.repository.save(aggregate);
    // emit InsightsRestored
  }

  async getInsights(insightsId: string): Promise<InsightsAggregate | null> {
    return await this.repository.findById(insightsId);
  }

  async validateInsights(insightsId: string): Promise<boolean> {
    const aggregate = await this.repository.findById(insightsId);
    if (!aggregate) return false;
    try {
      InsightPolicy.validateMetricIntegrity(aggregate.currentMetric);
      return true;
    } catch {
      return false;
    }
  }
}\n