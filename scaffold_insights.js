const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname);
const MODULE_DIR = path.join(ROOT_DIR, 'seller-insights');
const TEST_DIR = path.join(ROOT_DIR, 'tests', 'insights');
const DOCS_DIR = path.join(ROOT_DIR, 'docs', 'insights');

const DIRS = [
  path.join(MODULE_DIR, 'domain'),
  path.join(MODULE_DIR, 'application'),
  path.join(MODULE_DIR, 'repository'),
  path.join(MODULE_DIR, 'infrastructure', 'database', 'migrations'),
  TEST_DIR,
  DOCS_DIR
];

DIRS.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

const FILES = {
  [path.join(MODULE_DIR, 'domain', 'ValueObjects.ts')]: `export class InsightsId { constructor(public readonly value: string) {} }
export class MetricId { constructor(public readonly value: string) {} }
export class SnapshotId { constructor(public readonly value: string) {} }
export class ReportId { constructor(public readonly value: string) {} }
export class InsightVersionId { constructor(public readonly value: number) {} }
export class SellerReference { constructor(public readonly value: string) {} }
`,

  [path.join(MODULE_DIR, 'domain', 'InsightErrors.ts')]: `export class InsightsAlreadyExists extends Error { constructor(message: string) { super(message); this.name = "InsightsAlreadyExists"; } }
export class DuplicateSnapshot extends Error { constructor(message: string) { super(message); this.name = "DuplicateSnapshot"; } }
export class InvalidMetric extends Error { constructor(message: string) { super(message); this.name = "InvalidMetric"; } }
export class InsightsValidationFailed extends Error { constructor(message: string) { super(message); this.name = "InsightsValidationFailed"; } }
export class SnapshotCorrupted extends Error { constructor(message: string) { super(message); this.name = "SnapshotCorrupted"; } }
`,

  [path.join(MODULE_DIR, 'domain', 'InsightEvents.ts')]: `export interface InsightEvent { type: string; timestamp: Date; }
export class InsightsCreated implements InsightEvent { type = 'InsightsCreated'; constructor(public readonly insightsId: string, public timestamp: Date = new Date()) {} }
export class SnapshotGenerated implements InsightEvent { type = 'SnapshotGenerated'; constructor(public readonly insightsId: string, public readonly snapshotId: string, public timestamp: Date = new Date()) {} }
export class ReportGenerated implements InsightEvent { type = 'ReportGenerated'; constructor(public readonly insightsId: string, public readonly reportId: string, public timestamp: Date = new Date()) {} }
export class InsightsArchived implements InsightEvent { type = 'InsightsArchived'; constructor(public readonly insightsId: string, public timestamp: Date = new Date()) {} }
export class InsightsRestored implements InsightEvent { type = 'InsightsRestored'; constructor(public readonly insightsId: string, public timestamp: Date = new Date()) {} }
`,

  [path.join(MODULE_DIR, 'domain', 'InsightLifecycle.ts')]: `export enum InsightStatus { ACTIVE = 'ACTIVE', ARCHIVED = 'ARCHIVED' }
export class InsightLifecycle {
  constructor(public status: InsightStatus = InsightStatus.ACTIVE) {}
  archive() { this.status = InsightStatus.ARCHIVED; }
  restore() { this.status = InsightStatus.ACTIVE; }
}
`,

  [path.join(MODULE_DIR, 'domain', 'InsightVersion.ts')]: `import { InsightVersionId } from './ValueObjects';
export class InsightVersion {
  constructor(public version: InsightVersionId = new InsightVersionId(1)) {}
  increment() { this.version = new InsightVersionId(this.version.value + 1); }
}
`,

  [path.join(MODULE_DIR, 'domain', 'InsightsProfile.ts')]: `import { InsightsId, SellerReference } from './ValueObjects';
export class InsightsProfile {
  constructor(
    public readonly id: InsightsId,
    public readonly sellerReference: SellerReference
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'InsightMetric.ts')]: `import { MetricId } from './ValueObjects';
export class InsightMetric {
  public salesSummary: number = 0;
  public revenueSummary: number = 0;
  public storeHealthScore: number = 0;
  public trustIndicators: Record<string, any> = {};
  public growthIndicators: Record<string, any> = {};
  public operationalKPIs: Record<string, any> = {};

  constructor(public readonly id: MetricId) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'InsightSnapshot.ts')]: `import { SnapshotId } from './ValueObjects';
import { InsightMetric } from './InsightMetric';

export class InsightSnapshot {
  constructor(
    public readonly id: SnapshotId,
    public readonly metric: InsightMetric,
    public readonly timestamp: Date = new Date()
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'InsightReport.ts')]: `import { ReportId } from './ValueObjects';
export class InsightReport {
  constructor(
    public readonly id: ReportId,
    public title: string,
    public summary: string,
    public generatedAt: Date = new Date()
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'TrendAnalyzer.ts')]: `import { InsightSnapshot } from './InsightSnapshot';
export class TrendAnalyzer {
  static calculateRevenueTrend(snapshots: InsightSnapshot[]): string {
    if (snapshots.length < 2) return 'STABLE';
    const latest = snapshots[snapshots.length - 1].metric.revenueSummary;
    const previous = snapshots[snapshots.length - 2].metric.revenueSummary;
    if (latest > previous) return 'UPWARD';
    if (latest < previous) return 'DOWNWARD';
    return 'STABLE';
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'RecommendationPlaceholder.ts')]: `export class RecommendationPlaceholder {
  public futureAIRecommendations: string[] = [];
  public futureForecastModels: string[] = [];
  public futureGoalTracking: string[] = [];
}
`,

  [path.join(MODULE_DIR, 'domain', 'InsightPolicy.ts')]: `import { InvalidMetric, DuplicateSnapshot, InsightsAlreadyExists } from './InsightErrors';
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
}
`,

  [path.join(MODULE_DIR, 'domain', 'InsightValidationService.ts')]: `import { InsightPolicy } from './InsightPolicy';
import { InsightMetric } from './InsightMetric';

export class InsightValidationService {
  static validate(metric: InsightMetric) {
    InsightPolicy.validateMetricIntegrity(metric);
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'InsightsAggregate.ts')]: `import { InsightsProfile } from './InsightsProfile';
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
}
`,

  [path.join(MODULE_DIR, 'application', 'InsightsApplication.ts')]: `import { InsightsAggregate } from '../domain/InsightsAggregate';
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
}
`,

  [path.join(MODULE_DIR, 'repository', 'InsightsRepository.ts')]: `import { InsightsAggregate } from '../domain/InsightsAggregate';

export interface InsightsRepository {
  findById(id: string): Promise<InsightsAggregate | null>;
  countBySellerId(sellerId: string): Promise<number>;
  save(aggregate: InsightsAggregate): Promise<void>;
}
`,

  [path.join(MODULE_DIR, 'infrastructure', 'database', 'migrations', '001_create_insights.ts')]: `exports.up = async function(knex) {
  await knex.schema.createTable('seller_insights', table => {
    table.string('id').primary();
    table.string('seller_reference').notNullable().unique();
    table.jsonb('current_metric').notNullable();
    table.jsonb('recommendations').notNullable().defaultTo('{}');
    table.string('status').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at'); // Soft delete
  });

  await knex.schema.createTable('insight_snapshots', table => {
    table.string('id').primary();
    table.string('insights_id').notNullable().references('id').inTable('seller_insights');
    table.jsonb('metric').notNullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('insight_reports', table => {
    table.string('id').primary();
    table.string('insights_id').notNullable().references('id').inTable('seller_insights');
    table.string('title').notNullable();
    table.text('summary').notNullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTable('insight_reports');
  await knex.schema.dropTable('insight_snapshots');
  await knex.schema.dropTable('seller_insights');
};
`,

  [path.join(TEST_DIR, 'InsightsAggregate.test.ts')]: `import { InsightsAggregate } from '../../seller-insights/domain/InsightsAggregate';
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
});
`,

  [path.join(DOCS_DIR, 'InsightsDomainDiagram.md')]: `# Insights Domain Diagram
\`\`\`mermaid
classDiagram
  class InsightsAggregate {
    +InsightsProfile profile
    +InsightMetric currentMetric
    +InsightSnapshot[] snapshots
    +InsightReport[] reports
    +RecommendationPlaceholder recommendations
    +InsightLifecycle lifecycle
    +InsightVersion version
    +generateSnapshot()
    +generateReport()
    +archive()
  }
\`\`\`
`,

  [path.join(DOCS_DIR, 'MetricModel.md')]: `# Insights Metric Model
- **salesSummary**: Quantitative volume metrics.
- **revenueSummary**: Financial volume metrics.
- **storeHealthScore**: Bounded index (0-100) representing operational alignment.
- **trustIndicators**: Future extensions mapping to reputation scores.
- **growthIndicators**: Year-over-year or month-over-month growth attributes.
`,

  [path.join(DOCS_DIR, 'SnapshotLifecycle.md')]: `# Snapshot Lifecycle
\`\`\`mermaid
stateDiagram-v2
    [*] --> MetricGenerated : System Job
    MetricGenerated --> SnapshotValidated : Integrity Check
    SnapshotValidated --> AppendedToAggregate : Unique Day
    AppendedToAggregate --> Saved : Persisted to Read-Model
\`\`\`
`,

  [path.join(DOCS_DIR, 'ADR_Update.md')]: `# ADR: Seller Insights Foundation

**Date:** 2026-07-11
**Context:** Sprint 04.5.4

## Decision
Abstracted insights metrics into an append-only snapshot model tailored for read queries (P95 <30ms). Trend computation operates synchronously on the \`TrendAnalyzer\` by parsing the snapshots array. Advanced BI visualization and Machine Learning integration are intentionally omitted and deferred to future operational iterations.

## Consequences
- Requires storage capable of appending large quantities of snapshots.
- Future analytics workloads (Forecasts, AI goals) are structurally isolated via \`RecommendationPlaceholder\`.
- \`seller_insights\` table indexes enforce 1:1 constraints between a Seller and an Insights Profile.
`
};

for (const [filePath, content] of Object.entries(FILES)) {
  fs.writeFileSync(filePath, content.trim() + '\\n');
}
console.log('Seller Insights Foundation scaffolded successfully.');
