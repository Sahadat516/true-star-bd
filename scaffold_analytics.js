const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname);
const MODULE_DIR = path.join(ROOT_DIR, 'reputation-analytics');
const TEST_DIR = path.join(ROOT_DIR, 'tests', 'analytics');
const DOCS_DIR = path.join(ROOT_DIR, 'docs', 'analytics');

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
  [path.join(MODULE_DIR, 'domain', 'ValueObjects.ts')]: `export class AnalyticsId { constructor(public readonly value: string) {} }
export class SnapshotId { constructor(public readonly value: string) {} }
export class MetricReference { constructor(public readonly value: string) {} }
export class TrendReference { constructor(public readonly value: string) {} }
export class AnalyticsVersionId { constructor(public readonly value: number) {} }
export class SellerReference { constructor(public readonly value: string) {} }
`,

  [path.join(MODULE_DIR, 'domain', 'AnalyticsErrors.ts')]: `export class DuplicateSnapshot extends Error { constructor(message: string) { super(message); this.name = "DuplicateSnapshot"; } }
export class InvalidMetric extends Error { constructor(message: string) { super(message); this.name = "InvalidMetric"; } }
export class AnalyticsValidationFailed extends Error { constructor(message: string) { super(message); this.name = "AnalyticsValidationFailed"; } }
export class SnapshotCorrupted extends Error { constructor(message: string) { super(message); this.name = "SnapshotCorrupted"; } }
export class VersionConflict extends Error { constructor(message: string) { super(message); this.name = "VersionConflict"; } }
`,

  [path.join(MODULE_DIR, 'domain', 'AnalyticsEvents.ts')]: `export interface AnalyticsEvent { type: string; timestamp: Date; }
export class SnapshotCreated implements AnalyticsEvent { type = 'SnapshotCreated'; constructor(public readonly snapshotId: string, public timestamp: Date = new Date()) {} }
export class MetricsGenerated implements AnalyticsEvent { type = 'MetricsGenerated'; constructor(public readonly analyticsId: string, public timestamp: Date = new Date()) {} }
export class AnalyticsArchived implements AnalyticsEvent { type = 'AnalyticsArchived'; constructor(public readonly analyticsId: string, public timestamp: Date = new Date()) {} }
export class AnalyticsRestored implements AnalyticsEvent { type = 'AnalyticsRestored'; constructor(public readonly analyticsId: string, public timestamp: Date = new Date()) {} }
export class TrendCalculated implements AnalyticsEvent { type = 'TrendCalculated'; constructor(public readonly analyticsId: string, public readonly trendRef: string, public timestamp: Date = new Date()) {} }
`,

  [path.join(MODULE_DIR, 'domain', 'AnalyticsLifecycle.ts')]: `export enum AnalyticsStatus { ACTIVE = 'ACTIVE', ARCHIVED = 'ARCHIVED' }
export class AnalyticsLifecycle {
  constructor(public status: AnalyticsStatus = AnalyticsStatus.ACTIVE) {}
  archive() { this.status = AnalyticsStatus.ARCHIVED; }
  restore() { this.status = AnalyticsStatus.ACTIVE; }
}
`,

  [path.join(MODULE_DIR, 'domain', 'AnalyticsVersion.ts')]: `import { AnalyticsVersionId } from './ValueObjects';
import { VersionConflict } from './AnalyticsErrors';

export class AnalyticsVersion {
  constructor(public version: AnalyticsVersionId = new AnalyticsVersionId(1)) {}
  increment() { this.version = new AnalyticsVersionId(this.version.value + 1); }
  validate(expected: number) {
    if (this.version.value !== expected) {
      throw new VersionConflict(\`Expected version \${expected} but found \${this.version.value}\`);
    }
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'AnalyticsProfile.ts')]: `import { AnalyticsId, SellerReference } from './ValueObjects';

export class AnalyticsProfile {
  constructor(
    public readonly id: AnalyticsId,
    public readonly sellerReference: SellerReference
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'AnalyticsMetric.ts')]: `import { MetricReference } from './ValueObjects';

export class AnalyticsMetric {
  public averageRating: number = 0;
  public ratingDistribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  public reviewCount: number = 0;
  public moderationCount: number = 0;
  public trustScoreHistory: { date: Date, score: number }[] = [];
  public futureMLFeatures: string[] = [];
  public futureRiskIndicators: string[] = [];
  public futureForecastMetrics: string[] = [];

  constructor(public readonly reference: MetricReference) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'AnalyticsSnapshot.ts')]: `import { SnapshotId, AnalyticsId } from './ValueObjects';
import { AnalyticsMetric } from './AnalyticsMetric';

export class AnalyticsSnapshot {
  constructor(
    public readonly id: SnapshotId,
    public readonly analyticsId: AnalyticsId,
    public readonly data: AnalyticsMetric,
    public readonly timestamp: Date = new Date()
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'AnalyticsPolicy.ts')]: `import { DuplicateSnapshot, InvalidMetric } from './AnalyticsErrors';
import { AnalyticsMetric } from './AnalyticsMetric';
import { AnalyticsSnapshot } from './AnalyticsSnapshot';

export class AnalyticsPolicy {
  static validateMetricIntegrity(metric: AnalyticsMetric) {
    if (metric.averageRating < 0 || metric.averageRating > 5) {
      throw new InvalidMetric('Average rating must be between 0 and 5');
    }
    if (metric.reviewCount < 0) {
      throw new InvalidMetric('Review count cannot be negative');
    }
  }

  static preventDuplicateSnapshot(snapshots: AnalyticsSnapshot[], newTimestamp: Date) {
    const existing = snapshots.find(s => s.timestamp.toDateString() === newTimestamp.toDateString());
    if (existing) {
      throw new DuplicateSnapshot('A snapshot already exists for this date.');
    }
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'AnalyticsValidationService.ts')]: `import { AnalyticsPolicy } from './AnalyticsPolicy';
import { AnalyticsMetric } from './AnalyticsMetric';

export class AnalyticsValidationService {
  static validate(metric: AnalyticsMetric) {
    AnalyticsPolicy.validateMetricIntegrity(metric);
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'TrendAnalyzer.ts')]: `import { AnalyticsMetric } from './AnalyticsMetric';
import { TrendReference } from './ValueObjects';

export class TrendAnalyzer {
  static analyze(metrics: AnalyticsMetric[], reference: TrendReference): string {
    if (metrics.length < 2) return 'STABLE';
    const latest = metrics[metrics.length - 1].averageRating;
    const previous = metrics[metrics.length - 2].averageRating;
    if (latest > previous) return 'UPWARD';
    if (latest < previous) return 'DOWNWARD';
    return 'STABLE';
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'MetricAggregator.ts')]: `import { AnalyticsMetric } from './AnalyticsMetric';

export class MetricAggregator {
  static aggregate(historicalData: AnalyticsMetric[]): AnalyticsMetric {
    // In a real scenario, this would aggregate scores across a period
    return historicalData[historicalData.length - 1]; 
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'AnalyticsAggregate.ts')]: `import { AnalyticsProfile } from './AnalyticsProfile';
import { AnalyticsMetric } from './AnalyticsMetric';
import { AnalyticsSnapshot } from './AnalyticsSnapshot';
import { AnalyticsLifecycle } from './AnalyticsLifecycle';
import { AnalyticsVersion } from './AnalyticsVersion';
import { AnalyticsValidationService } from './AnalyticsValidationService';
import { AnalyticsPolicy } from './AnalyticsPolicy';
import { TrendAnalyzer } from './TrendAnalyzer';
import { MetricAggregator } from './MetricAggregator';
import { TrendReference, SnapshotId } from './ValueObjects';

export class AnalyticsAggregate {
  public snapshots: AnalyticsSnapshot[] = [];
  public trendIndicators: { ref: TrendReference, trend: string }[] = [];

  constructor(
    public readonly profile: AnalyticsProfile,
    public currentMetric: AnalyticsMetric,
    public lifecycle: AnalyticsLifecycle,
    public version: AnalyticsVersion
  ) {
    AnalyticsValidationService.validate(this.currentMetric);
  }

  createSnapshot(snapshotId: SnapshotId) {
    AnalyticsPolicy.preventDuplicateSnapshot(this.snapshots, new Date());
    
    // Deep clone the metric to ensure immutability in the snapshot
    const metricClone = JSON.parse(JSON.stringify(this.currentMetric));
    const snapshot = new AnalyticsSnapshot(snapshotId, this.profile.id, metricClone);
    this.snapshots.push(snapshot);
    this.version.increment();
  }

  generateMetrics(newMetric: AnalyticsMetric) {
    AnalyticsValidationService.validate(newMetric);
    this.currentMetric = newMetric;
    this.version.increment();
  }

  calculateTrend(ref: TrendReference) {
    const historicalMetrics = this.snapshots.map(s => s.data);
    const trend = TrendAnalyzer.analyze([...historicalMetrics, this.currentMetric], ref);
    this.trendIndicators.push({ ref, trend });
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

  [path.join(MODULE_DIR, 'application', 'AnalyticsApplication.ts')]: `import { AnalyticsAggregate } from '../domain/AnalyticsAggregate';
import { AnalyticsRepository } from '../repository/AnalyticsRepository';
import { AnalyticsProfile } from '../domain/AnalyticsProfile';
import { AnalyticsMetric } from '../domain/AnalyticsMetric';
import { AnalyticsLifecycle } from '../domain/AnalyticsLifecycle';
import { AnalyticsVersion } from '../domain/AnalyticsVersion';
import { AnalyticsId, SnapshotId, MetricReference, SellerReference, TrendReference } from '../domain/ValueObjects';
import { AnalyticsValidationService } from '../domain/AnalyticsValidationService';
import { SnapshotCreated, MetricsGenerated, AnalyticsArchived, AnalyticsRestored, TrendCalculated } from '../domain/AnalyticsEvents';

export class AnalyticsApplication {
  constructor(private readonly repository: AnalyticsRepository) {}

  async createSnapshot(analyticsId: string): Promise<void> {
    const aggregate = await this.repository.findById(analyticsId);
    if (!aggregate) throw new Error("Analytics profile not found");

    aggregate.createSnapshot(new SnapshotId('snap-' + Date.now()));
    await this.repository.save(aggregate);
    // emit SnapshotCreated
  }

  async generateMetrics(analyticsId: string, averageRating: number, reviewCount: number, moderationCount: number): Promise<void> {
    const aggregate = await this.repository.findById(analyticsId);
    if (!aggregate) throw new Error("Analytics profile not found");

    const newMetric = new AnalyticsMetric(new MetricReference('met-' + Date.now()));
    newMetric.averageRating = averageRating;
    newMetric.reviewCount = reviewCount;
    newMetric.moderationCount = moderationCount;

    aggregate.generateMetrics(newMetric);
    
    // Also calculate trends after new metrics
    aggregate.calculateTrend(new TrendReference('trend-' + Date.now()));
    
    await this.repository.save(aggregate);
    // emit MetricsGenerated
    // emit TrendCalculated
  }

  async getAnalytics(analyticsId: string): Promise<AnalyticsAggregate | null> {
    return await this.repository.findById(analyticsId);
  }

  async archiveSnapshot(analyticsId: string): Promise<void> {
    const aggregate = await this.repository.findById(analyticsId);
    if (!aggregate) throw new Error("Analytics profile not found");

    aggregate.archive();
    await this.repository.save(aggregate);
    // emit AnalyticsArchived
  }

  async restoreSnapshot(analyticsId: string): Promise<void> {
    const aggregate = await this.repository.findById(analyticsId);
    if (!aggregate) throw new Error("Analytics profile not found");

    aggregate.restore();
    await this.repository.save(aggregate);
    // emit AnalyticsRestored
  }

  async validateAnalytics(analyticsId: string): Promise<boolean> {
    const aggregate = await this.repository.findById(analyticsId);
    if (!aggregate) return false;
    
    try {
      AnalyticsValidationService.validate(aggregate.currentMetric);
      return true;
    } catch {
      return false;
    }
  }
}
`,

  [path.join(MODULE_DIR, 'repository', 'AnalyticsRepository.ts')]: `import { AnalyticsAggregate } from '../domain/AnalyticsAggregate';

export interface AnalyticsRepository {
  findById(id: string): Promise<AnalyticsAggregate | null>;
  findBySellerId(sellerId: string): Promise<AnalyticsAggregate | null>;
  save(aggregate: AnalyticsAggregate): Promise<void>;
}
`,

  [path.join(MODULE_DIR, 'infrastructure', 'database', 'migrations', '001_create_analytics.ts')]: `exports.up = async function(knex) {
  await knex.schema.createTable('analytics_profiles', table => {
    table.string('id').primary();
    table.string('seller_reference').notNullable().unique();
    table.jsonb('current_metric').notNullable();
    table.jsonb('trend_indicators').notNullable().defaultTo('[]');
    table.string('status').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at'); // Soft delete
  });

  await knex.schema.createTable('analytics_snapshots', table => {
    table.string('id').primary();
    table.string('analytics_id').notNullable().references('id').inTable('analytics_profiles');
    table.jsonb('data').notNullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTable('analytics_snapshots');
  await knex.schema.dropTable('analytics_profiles');
};
`,

  [path.join(TEST_DIR, 'AnalyticsAggregate.test.ts')]: `import { AnalyticsAggregate } from '../../reputation-analytics/domain/AnalyticsAggregate';
import { AnalyticsProfile } from '../../reputation-analytics/domain/AnalyticsProfile';
import { AnalyticsMetric } from '../../reputation-analytics/domain/AnalyticsMetric';
import { AnalyticsLifecycle } from '../../reputation-analytics/domain/AnalyticsLifecycle';
import { AnalyticsVersion } from '../../reputation-analytics/domain/AnalyticsVersion';
import { AnalyticsId, SellerReference, MetricReference, SnapshotId, TrendReference } from '../../reputation-analytics/domain/ValueObjects';
import { InvalidMetric, DuplicateSnapshot } from '../../reputation-analytics/domain/AnalyticsErrors';

describe('AnalyticsAggregate', () => {
  it('should validate metrics on creation', () => {
    const profile = new AnalyticsProfile(new AnalyticsId('1'), new SellerReference('sel1'));
    const metric = new AnalyticsMetric(new MetricReference('m1'));
    metric.averageRating = 6; // Invalid
    
    expect(() => {
      new AnalyticsAggregate(profile, metric, new AnalyticsLifecycle(), new AnalyticsVersion());
    }).toThrow(InvalidMetric);
  });

  it('should prevent duplicate snapshots for same date', () => {
    const profile = new AnalyticsProfile(new AnalyticsId('1'), new SellerReference('sel1'));
    const metric = new AnalyticsMetric(new MetricReference('m1'));
    metric.averageRating = 4.5;
    const aggregate = new AnalyticsAggregate(profile, metric, new AnalyticsLifecycle(), new AnalyticsVersion());
    
    aggregate.createSnapshot(new SnapshotId('snap1'));
    expect(() => {
      aggregate.createSnapshot(new SnapshotId('snap2'));
    }).toThrow(DuplicateSnapshot);
  });
  
  it('should calculate trends', () => {
    const profile = new AnalyticsProfile(new AnalyticsId('1'), new SellerReference('sel1'));
    const metric1 = new AnalyticsMetric(new MetricReference('m1'));
    metric1.averageRating = 4.0;
    const aggregate = new AnalyticsAggregate(profile, metric1, new AnalyticsLifecycle(), new AnalyticsVersion());
    
    const metric2 = new AnalyticsMetric(new MetricReference('m2'));
    metric2.averageRating = 4.5;
    aggregate.generateMetrics(metric2);
    aggregate.calculateTrend(new TrendReference('t1'));
    
    expect(aggregate.trendIndicators.length).toBe(1);
    expect(aggregate.trendIndicators[0].trend).toBe('UPWARD');
  });
});
`,

  [path.join(DOCS_DIR, 'AnalyticsDomainDiagram.md')]: `# Analytics Domain Diagram
\`\`\`mermaid
classDiagram
  class AnalyticsAggregate {
    +AnalyticsProfile profile
    +AnalyticsMetric currentMetric
    +AnalyticsSnapshot[] snapshots
    +AnalyticsLifecycle lifecycle
    +AnalyticsVersion version
    +createSnapshot()
    +generateMetrics()
    +calculateTrend()
    +archive()
  }
\`\`\`
`,

  [path.join(DOCS_DIR, 'MetricModel.md')]: `# Metric Model
- **averageRating**: Decimal representation of the rating aggregate.
- **ratingDistribution**: Object breaking down the count of 1-5 star ratings.
- **reviewCount**: Total number of active reviews.
- **moderationCount**: Total number of moderate/rejected actions taken against a profile.
- **trustScoreHistory**: Array storing trust scores along with a date timestamp.
`,

  [path.join(DOCS_DIR, 'SnapshotModel.md')]: `# Snapshot Model
Snapshots are highly immutable points-in-time references. 
- Created periodically (e.g. daily cron-job).
- Cannot be altered once generated.
- Used for trend calculation and future forecasting.
`,

  [path.join(DOCS_DIR, 'ADR_Update.md')]: `# ADR: Reputation Analytics Foundation

**Date:** 2026-07-11
**Context:** Sprint 04.4.4

## Decision
Implemented the Reputation Analytics Foundation as a read-model pattern optimized for metric retrieval and snapshotting. BI integrations and ML models are deferred. Aggregations happen periodically rather than directly on the write path (eventually consistent).

## Consequences
- Requires a separate cron-job or event listener to trigger \`createSnapshot\` and \`generateMetrics\`.
- Snapshots are immutable and protected by \`DuplicateSnapshot\` policy per day.
- \`AnalyticsAggregate\` stores \`currentMetric\` dynamically, while historical reference is accessed through the snapshots array.
`
};

for (const [filePath, content] of Object.entries(FILES)) {
  fs.writeFileSync(filePath, content.trim() + '\\n');
}
console.log('Reputation Analytics Foundation scaffolded successfully.');
