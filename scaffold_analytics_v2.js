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
export class TrendReference { constructor(public readonly value: string) {} }
export class BenchmarkReference { constructor(public readonly value: string) {} }
export class AnalyticsVersionId { constructor(public readonly value: number) {} }
export class SellerReference { constructor(public readonly value: string) {} }
`,

  [path.join(MODULE_DIR, 'domain', 'AnalyticsErrors.ts')]: `export class AnalyticsAlreadyExists extends Error { constructor(message: string) { super(message); this.name = "AnalyticsAlreadyExists"; } }
export class InvalidMetricsSnapshot extends Error { constructor(message: string) { super(message); this.name = "InvalidMetricsSnapshot"; } }
export class TrendCorrupted extends Error { constructor(message: string) { super(message); this.name = "TrendCorrupted"; } }
export class BenchmarkReferenceInvalid extends Error { constructor(message: string) { super(message); this.name = "BenchmarkReferenceInvalid"; } }
export class AnalyticsValidationFailed extends Error { constructor(message: string) { super(message); this.name = "AnalyticsValidationFailed"; } }
`,

  [path.join(MODULE_DIR, 'domain', 'AnalyticsEvents.ts')]: `export interface AnalyticsEvent { type: string; timestamp: Date; }
export class AnalyticsCreated implements AnalyticsEvent { type = 'AnalyticsCreated'; constructor(public readonly analyticsId: string, public timestamp: Date = new Date()) {} }
export class SnapshotUpdated implements AnalyticsEvent { type = 'SnapshotUpdated'; constructor(public readonly analyticsId: string, public readonly snapshotId: string, public timestamp: Date = new Date()) {} }
export class TrendCalculated implements AnalyticsEvent { type = 'TrendCalculated'; constructor(public readonly analyticsId: string, public timestamp: Date = new Date()) {} }
export class AnalyticsArchived implements AnalyticsEvent { type = 'AnalyticsArchived'; constructor(public readonly analyticsId: string, public timestamp: Date = new Date()) {} }
export class AnalyticsRestored implements AnalyticsEvent { type = 'AnalyticsRestored'; constructor(public readonly analyticsId: string, public timestamp: Date = new Date()) {} }
`,

  [path.join(MODULE_DIR, 'domain', 'AnalyticsLifecycle.ts')]: `export enum AnalyticsStatus { ACTIVE = 'ACTIVE', ARCHIVED = 'ARCHIVED' }
export class AnalyticsLifecycle {
  constructor(public status: AnalyticsStatus = AnalyticsStatus.ACTIVE) {}
  archive() { this.status = AnalyticsStatus.ARCHIVED; }
  restore() { this.status = AnalyticsStatus.ACTIVE; }
}
`,

  [path.join(MODULE_DIR, 'domain', 'AnalyticsVersion.ts')]: `import { AnalyticsVersionId } from './ValueObjects';
export class AnalyticsVersion {
  constructor(public version: AnalyticsVersionId = new AnalyticsVersionId(1)) {}
  increment() { this.version = new AnalyticsVersionId(this.version.value + 1); }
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

  [path.join(MODULE_DIR, 'domain', 'MetricsSnapshot.ts')]: `import { SnapshotId } from './ValueObjects';
export class MetricsSnapshot {
  public averageRating: number = 0;
  public ratingDistribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  public trustScoreTrend: string = 'STABLE';
  public reviewActivity: number = 0;
  public moderationStatistics: number = 0;
  public buyerSatisfactionMetrics: number = 0;
  public futureSentimentMetrics: string[] = [];
  public futureFraudCorrelation: string[] = [];
  public futureAISignals: string[] = [];
  public futurePredictiveMetrics: string[] = [];

  constructor(
    public readonly id: SnapshotId,
    public readonly timestamp: Date = new Date()
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'TrendAnalysis.ts')]: `import { TrendReference } from './ValueObjects';
import { MetricsSnapshot } from './MetricsSnapshot';
export class TrendAnalysis {
  constructor(
    public readonly reference: TrendReference,
    public description: string,
    public timestamp: Date = new Date()
  ) {}

  static calculateFromSnapshots(snapshots: MetricsSnapshot[]): string {
    if (snapshots.length < 2) return 'STABLE';
    const current = snapshots[snapshots.length - 1].averageRating;
    const previous = snapshots[snapshots.length - 2].averageRating;
    if (current > previous) return 'UPWARD';
    if (current < previous) return 'DOWNWARD';
    return 'STABLE';
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'BenchmarkProfile.ts')]: `import { BenchmarkReference } from './ValueObjects';
export class BenchmarkProfile {
  constructor(
    public readonly reference: BenchmarkReference,
    public averageIndustryRating: number,
    public topPercentileThreshold: number
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'AnalyticsPolicy.ts')]: `import { InvalidMetricsSnapshot, BenchmarkReferenceInvalid } from './AnalyticsErrors';
import { MetricsSnapshot } from './MetricsSnapshot';
import { BenchmarkProfile } from './BenchmarkProfile';
export class AnalyticsPolicy {
  static validateSnapshotIntegrity(snapshot: MetricsSnapshot) {
    if (snapshot.averageRating < 0 || snapshot.averageRating > 5) {
      throw new InvalidMetricsSnapshot('Average rating must be between 0 and 5');
    }
    if (snapshot.reviewActivity < 0 || snapshot.moderationStatistics < 0) {
      throw new InvalidMetricsSnapshot('Metrics cannot be negative');
    }
  }

  static validateBenchmarkReference(benchmark: BenchmarkProfile | null) {
    if (!benchmark) {
      throw new BenchmarkReferenceInvalid('A valid benchmark profile is required.');
    }
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'AnalyticsValidationService.ts')]: `import { AnalyticsPolicy } from './AnalyticsPolicy';
import { MetricsSnapshot } from './MetricsSnapshot';
export class AnalyticsValidationService {
  static validate(snapshot: MetricsSnapshot) {
    AnalyticsPolicy.validateSnapshotIntegrity(snapshot);
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'AnalyticsAggregate.ts')]: `import { AnalyticsProfile } from './AnalyticsProfile';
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
}
`,

  [path.join(MODULE_DIR, 'application', 'AnalyticsApplication.ts')]: `import { AnalyticsAggregate } from '../domain/AnalyticsAggregate';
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
    table.string('status').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at');
  });

  await knex.schema.createTable('analytics_snapshots', table => {
    table.string('id').primary();
    table.string('analytics_id').notNullable().references('id').inTable('analytics_profiles');
    table.decimal('average_rating', 3, 2).notNullable();
    table.integer('review_activity').notNullable();
    table.integer('moderation_statistics').notNullable();
    table.jsonb('rating_distribution').notNullable();
    table.jsonb('future_metrics').notNullable().defaultTo('{}');
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('analytics_trends', table => {
    table.string('reference').primary();
    table.string('analytics_id').notNullable().references('id').inTable('analytics_profiles');
    table.string('description').notNullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTable('analytics_trends');
  await knex.schema.dropTable('analytics_snapshots');
  await knex.schema.dropTable('analytics_profiles');
};
`,

  [path.join(TEST_DIR, 'AnalyticsAggregate.test.ts')]: `import { AnalyticsAggregate } from '../../reputation-analytics/domain/AnalyticsAggregate';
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
});
`,

  [path.join(DOCS_DIR, 'AnalyticsDomainDiagram.md')]: `# Analytics Domain Diagram
\`\`\`mermaid
classDiagram
  class AnalyticsAggregate {
    +AnalyticsProfile profile
    +MetricsSnapshot[] snapshots
    +TrendAnalysis[] trends
    +BenchmarkProfile benchmark
    +AnalyticsLifecycle lifecycle
    +AnalyticsVersion version
    +updateMetricsSnapshot()
    +archive()
  }
\`\`\`
`,

  [path.join(DOCS_DIR, 'MetricsModel.md')]: `# Metrics Model
Snapshots store immutable state at a specific point in time:
- **averageRating** (0-5)
- **reviewActivity** (Total active reviews)
- **moderationStatistics** (Total moderation interventions)
- **ratingDistribution** (Breakdown of 1 to 5 stars)
- **trustScoreTrend** (STABLE, UPWARD, DOWNWARD)
`,

  [path.join(DOCS_DIR, 'SnapshotLifecycle.md')]: `# Snapshot Lifecycle
1. Application layer calculates or ingests new metrics.
2. \`MetricsSnapshot\` object is created.
3. Passed to \`AnalyticsAggregate.updateMetricsSnapshot()\`.
4. Integrity is verified via \`AnalyticsValidationService\`.
5. Aggregate calculates the \`TrendAnalysis\` by comparing to previous snapshots.
6. Snapshot and Trend are appended to the Aggregate.
7. Snapshot is saved to read-optimized storage for querying.
`,

  [path.join(DOCS_DIR, 'ADR_Update.md')]: `# ADR: Reputation Analytics Foundation

**Date:** 2026-07-11
**Context:** Sprint 04.4.4 (Updated)

## Decision
Implemented the Reputation Analytics Foundation focusing on \`MetricsSnapshot\` and \`TrendAnalysis\` entities. Historical data is structured as immutable snapshots attached to an \`AnalyticsAggregate\`. 

## Consequences
- Requires storage capable of appending large quantities of snapshots, separated into an \`analytics_snapshots\` table.
- Trend calculation is handled synchronously during snapshot update.
- Future AI signals and sentiment metrics are supported as open schemas (JSONB).
`
};

for (const [filePath, content] of Object.entries(FILES)) {
  fs.writeFileSync(filePath, content.trim() + '\\n');
}
console.log('Reputation Analytics Foundation V2 scaffolded successfully.');
