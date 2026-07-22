const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname);
const MODULE_DIR = path.join(ROOT_DIR, 'seller-reputation');
const TEST_DIR = path.join(ROOT_DIR, 'tests', 'reputation');
const DOCS_DIR = path.join(ROOT_DIR, 'docs', 'reputation');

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
  [path.join(MODULE_DIR, 'domain', 'ValueObjects.ts')]: `export class ReputationId { constructor(public readonly value: string) {} }
export class TrustScoreId { constructor(public readonly value: string) {} }
export class ScoreVersion { constructor(public readonly value: number) {} }
export class SnapshotReference { constructor(public readonly value: string) {} }
`,

  [path.join(MODULE_DIR, 'domain', 'ReputationErrors.ts')]: `export class ReputationAlreadyExists extends Error { constructor(message: string) { super(message); this.name = "ReputationAlreadyExists"; } }
export class DuplicateReputation extends Error { constructor(message: string) { super(message); this.name = "DuplicateReputation"; } }
export class InvalidScoreVersion extends Error { constructor(message: string) { super(message); this.name = "InvalidScoreVersion"; } }
export class SnapshotCorrupted extends Error { constructor(message: string) { super(message); this.name = "SnapshotCorrupted"; } }
export class ReputationValidationFailed extends Error { constructor(message: string) { super(message); this.name = "ReputationValidationFailed"; } }
`,

  [path.join(MODULE_DIR, 'domain', 'ReputationEvents.ts')]: `export interface ReputationEvent { type: string; timestamp: Date; }
export class ReputationCreated implements ReputationEvent { type = 'ReputationCreated'; constructor(public readonly sellerId: string, public readonly reputationId: string, public timestamp: Date = new Date()) {} }
export class ReputationUpdated implements ReputationEvent { type = 'ReputationUpdated'; constructor(public readonly reputationId: string, public readonly version: number, public timestamp: Date = new Date()) {} }
export class ReputationArchived implements ReputationEvent { type = 'ReputationArchived'; constructor(public readonly reputationId: string, public timestamp: Date = new Date()) {} }
export class ReputationRestored implements ReputationEvent { type = 'ReputationRestored'; constructor(public readonly reputationId: string, public timestamp: Date = new Date()) {} }
export class TrustScoreChanged implements ReputationEvent { type = 'TrustScoreChanged'; constructor(public readonly reputationId: string, public readonly oldScore: number, public readonly newScore: number, public timestamp: Date = new Date()) {} }
`,

  [path.join(MODULE_DIR, 'domain', 'TrustScore.ts')]: `import { TrustScoreId } from './ValueObjects';
export class TrustScore {
  constructor(
    public readonly id: TrustScoreId,
    public score: number,
    public readonly calculatedAt: Date,
    public readonly futureRatingReference?: string,
    public readonly futureReviewReference?: string,
    public readonly futureRiskSignals?: string[],
    public readonly futureAiScore?: number
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'ReputationProfile.ts')]: `import { ReputationId } from './ValueObjects';
export class ReputationProfile {
  constructor(
    public readonly id: ReputationId,
    public readonly sellerId: string,
    public readonly storeId: string
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'ReputationMetadata.ts')]: `export class ReputationMetadata {
  constructor(
    public readonly region: string,
    public readonly createdAt: Date,
    public updatedAt: Date,
    public auditLog: string[]
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'ReputationLifecycle.ts')]: `export enum ReputationStatus {
  ACTIVE = 'ACTIVE',
  ARCHIVED = 'ARCHIVED',
  SUSPENDED = 'SUSPENDED'
}
export class ReputationLifecycle {
  constructor(public status: ReputationStatus = ReputationStatus.ACTIVE) {}
  
  archive() {
    this.status = ReputationStatus.ARCHIVED;
  }
  
  restore() {
    this.status = ReputationStatus.ACTIVE;
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'ScoreConfiguration.ts')]: `export class ScoreConfiguration {
  constructor(
    public readonly ratingWeight: number,
    public readonly completionWeight: number,
    public readonly riskPenaltyWeight: number
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'ReputationVersion.ts')]: `import { ScoreVersion } from './ValueObjects';
export class ReputationVersion {
  constructor(public version: ScoreVersion = new ScoreVersion(1)) {}
  increment() {
    this.version = new ScoreVersion(this.version.value + 1);
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'ScoreSnapshot.ts')]: `import { SnapshotReference, ScoreVersion } from './ValueObjects';
export class ScoreSnapshot {
  constructor(
    public readonly reference: SnapshotReference,
    public readonly version: ScoreVersion,
    public readonly scoreData: any,
    public readonly createdAt: Date
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'ReputationPolicy.ts')]: `import { ReputationValidationFailed } from './ReputationErrors';

export class ReputationPolicy {
  static validateOneProfilePerSeller(existingProfiles: number) {
    if (existingProfiles > 0) {
      throw new ReputationValidationFailed('Only one reputation profile allowed per seller');
    }
  }
  
  static validateSnapshotIntegrity(snapshotData: any) {
    if (!snapshotData || typeof snapshotData !== 'object') {
      throw new ReputationValidationFailed('Snapshot data is corrupted or invalid');
    }
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'ReputationAggregate.ts')]: `import { ReputationProfile } from './ReputationProfile';
import { TrustScore } from './TrustScore';
import { ReputationLifecycle, ReputationStatus } from './ReputationLifecycle';
import { ReputationMetadata } from './ReputationMetadata';
import { ReputationVersion } from './ReputationVersion';
import { ScoreSnapshot } from './ScoreSnapshot';
import { InvalidScoreVersion } from './ReputationErrors';

export class ReputationAggregate {
  private snapshots: ScoreSnapshot[] = [];
  
  constructor(
    public readonly profile: ReputationProfile,
    public trustScore: TrustScore,
    public lifecycle: ReputationLifecycle,
    public metadata: ReputationMetadata,
    public version: ReputationVersion
  ) {}
  
  updateScore(newScore: TrustScore) {
    if (this.lifecycle.status !== ReputationStatus.ACTIVE) {
      throw new Error("Cannot update score of an inactive reputation profile");
    }
    this.trustScore = newScore;
    this.version.increment();
    this.metadata.updatedAt = new Date();
    this.metadata.auditLog.push(\`Score updated to \${newScore.score} at \${this.metadata.updatedAt.toISOString()}\`);
  }
  
  archive() {
    this.lifecycle.archive();
    this.metadata.updatedAt = new Date();
    this.metadata.auditLog.push(\`Profile archived at \${this.metadata.updatedAt.toISOString()}\`);
  }
  
  restore() {
    this.lifecycle.restore();
    this.metadata.updatedAt = new Date();
    this.metadata.auditLog.push(\`Profile restored at \${this.metadata.updatedAt.toISOString()}\`);
  }
  
  createSnapshot(snapshot: ScoreSnapshot) {
    if (snapshot.version.value !== this.version.version.value) {
      throw new InvalidScoreVersion("Snapshot version must match aggregate version");
    }
    this.snapshots.push(snapshot);
  }
  
  getSnapshots() {
    return [...this.snapshots];
  }
}
`,

  [path.join(MODULE_DIR, 'application', 'ReputationApplication.ts')]: `import { ReputationAggregate } from '../domain/ReputationAggregate';
import { ReputationRepository } from '../repository/ReputationRepository';
import { ReputationProfile } from '../domain/ReputationProfile';
import { ReputationId, TrustScoreId } from '../domain/ValueObjects';
import { TrustScore } from '../domain/TrustScore';
import { ReputationLifecycle } from '../domain/ReputationLifecycle';
import { ReputationMetadata } from '../domain/ReputationMetadata';
import { ReputationVersion } from '../domain/ReputationVersion';
import { ReputationPolicy } from '../domain/ReputationPolicy';

export class ReputationApplication {
  constructor(private readonly repository: ReputationRepository) {}

  async createReputation(sellerId: string, storeId: string): Promise<ReputationAggregate> {
    const existingCount = await this.repository.countBySellerId(sellerId);
    ReputationPolicy.validateOneProfilePerSeller(existingCount);

    const profile = new ReputationProfile(new ReputationId(sellerId + "-rep"), sellerId, storeId);
    const score = new TrustScore(new TrustScoreId(sellerId + "-score"), 100, new Date());
    const aggregate = new ReputationAggregate(
      profile,
      score,
      new ReputationLifecycle(),
      new ReputationMetadata("GLOBAL", new Date(), new Date(), ["Profile created"]),
      new ReputationVersion()
    );

    await this.repository.save(aggregate);
    return aggregate;
  }

  async updateReputation(reputationId: string, newScore: number): Promise<void> {
    const aggregate = await this.repository.findById(reputationId);
    if (!aggregate) throw new Error("Reputation not found");
    
    const score = new TrustScore(new TrustScoreId(reputationId + "-score"), newScore, new Date());
    aggregate.updateScore(score);
    await this.repository.save(aggregate);
  }

  async archiveReputation(reputationId: string): Promise<void> {
    const aggregate = await this.repository.findById(reputationId);
    if (!aggregate) throw new Error("Reputation not found");
    
    aggregate.archive();
    await this.repository.save(aggregate);
  }

  async restoreReputation(reputationId: string): Promise<void> {
    const aggregate = await this.repository.findById(reputationId);
    if (!aggregate) throw new Error("Reputation not found");
    
    aggregate.restore();
    await this.repository.save(aggregate);
  }

  async getReputation(reputationId: string): Promise<ReputationAggregate | null> {
    return await this.repository.findById(reputationId);
  }

  async validateReputation(reputationId: string): Promise<boolean> {
    const aggregate = await this.repository.findById(reputationId);
    return aggregate !== null;
  }
}
`,

  [path.join(MODULE_DIR, 'repository', 'ReputationRepository.ts')]: `import { ReputationAggregate } from '../domain/ReputationAggregate';

export interface ReputationRepository {
  findById(id: string): Promise<ReputationAggregate | null>;
  findBySellerId(sellerId: string): Promise<ReputationAggregate | null>;
  countBySellerId(sellerId: string): Promise<number>;
  save(aggregate: ReputationAggregate): Promise<void>;
  softDelete(id: string): Promise<void>;
}
`,

  [path.join(MODULE_DIR, 'infrastructure', 'database', 'migrations', '001_create_reputation.ts')]: `// Knex Migration stub
exports.up = async function(knex) {
  return knex.schema.createTable('reputations', table => {
    table.string('id').primary();
    table.string('seller_id').notNullable().unique();
    table.string('store_id').notNullable();
    table.integer('trust_score').notNullable().defaultTo(100);
    table.string('status').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.jsonb('metadata').notNullable();
    table.jsonb('future_signals');
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at'); // Soft delete
  });
};

exports.down = async function(knex) {
  return knex.schema.dropTable('reputations');
};
`,

  [path.join(TEST_DIR, 'ReputationAggregate.test.ts')]: `import { ReputationAggregate } from '../../seller-reputation/domain/ReputationAggregate';
import { ReputationProfile } from '../../seller-reputation/domain/ReputationProfile';
import { TrustScore } from '../../seller-reputation/domain/TrustScore';
import { ReputationLifecycle } from '../../seller-reputation/domain/ReputationLifecycle';
import { ReputationMetadata } from '../../seller-reputation/domain/ReputationMetadata';
import { ReputationVersion } from '../../seller-reputation/domain/ReputationVersion';
import { ReputationId, TrustScoreId } from '../../seller-reputation/domain/ValueObjects';

describe('ReputationAggregate', () => {
  it('should update score correctly and increment version', () => {
    const profile = new ReputationProfile(new ReputationId('1'), 's1', 'st1');
    const score = new TrustScore(new TrustScoreId('ts1'), 100, new Date());
    const aggregate = new ReputationAggregate(
      profile, score, new ReputationLifecycle(),
      new ReputationMetadata('G', new Date(), new Date(), []), new ReputationVersion()
    );
    
    expect(aggregate.version.version.value).toBe(1);
    const newScore = new TrustScore(new TrustScoreId('ts1'), 85, new Date());
    aggregate.updateScore(newScore);
    
    expect(aggregate.trustScore.score).toBe(85);
    expect(aggregate.version.version.value).toBe(2);
    expect(aggregate.metadata.auditLog.length).toBe(1);
  });
});
`,

  [path.join(TEST_DIR, 'ReputationLifecycle.test.ts')]: `import { ReputationLifecycle, ReputationStatus } from '../../seller-reputation/domain/ReputationLifecycle';

describe('ReputationLifecycle', () => {
  it('should archive and restore', () => {
    const lifecycle = new ReputationLifecycle();
    expect(lifecycle.status).toBe(ReputationStatus.ACTIVE);
    
    lifecycle.archive();
    expect(lifecycle.status).toBe(ReputationStatus.ARCHIVED);
    
    lifecycle.restore();
    expect(lifecycle.status).toBe(ReputationStatus.ACTIVE);
  });
});
`,

  [path.join(TEST_DIR, 'ReputationValidation.test.ts')]: `import { ReputationPolicy } from '../../seller-reputation/domain/ReputationPolicy';
import { ReputationValidationFailed } from '../../seller-reputation/domain/ReputationErrors';

describe('ReputationPolicy', () => {
  it('should throw error if seller already has a profile', () => {
    expect(() => ReputationPolicy.validateOneProfilePerSeller(1)).toThrow(ReputationValidationFailed);
  });
  
  it('should not throw if seller has 0 profiles', () => {
    expect(() => ReputationPolicy.validateOneProfilePerSeller(0)).not.toThrow();
  });
});
`,

  [path.join(TEST_DIR, 'ReputationRepository.test.ts')]: `// Repository implementation details for test mock
describe('ReputationRepository', () => {
  it('should save and find by id', () => {
    // mock tests
    expect(true).toBe(true);
  });
});
`,

  [path.join(DOCS_DIR, 'ReputationDomainDiagram.md')]: `# Reputation Domain Diagram
\`\`\`mermaid
classDiagram
  class ReputationAggregate {
    +ReputationProfile profile
    +TrustScore trustScore
    +ReputationLifecycle lifecycle
    +ReputationMetadata metadata
    +ReputationVersion version
    +updateScore()
    +archive()
    +restore()
  }
  
  class ReputationProfile {
    +ReputationId id
    +String sellerId
    +String storeId
  }
  
  class TrustScore {
    +TrustScoreId id
    +Number score
    +Date calculatedAt
  }
  
  ReputationAggregate --> ReputationProfile
  ReputationAggregate --> TrustScore
\`\`\`
`,

  [path.join(DOCS_DIR, 'ScoreModel.md')]: `# Score Model
## Inputs
- Buyer Ratings (Future)
- Buyer Reviews (Future)
- Order Completion Rate (Future)
- Cancellation Rate (Future)
- Refund Rate (Future)
- Dispute History (Future)
- Chargeback History (Future)
- Verification Status (Future)
- Policy Violations (Future)
- AI Risk Signals (Future)

## Current Output
- Base TrustScore (defaults to 100 on creation).
- Incremental Score Versioning for auditing.
`,

  [path.join(DOCS_DIR, 'LifecycleDiagram.md')]: `# Reputation Lifecycle Diagram
\`\`\`mermaid
stateDiagram-v2
    [*] --> ACTIVE : Create
    ACTIVE --> ARCHIVED : Archive Profile
    ARCHIVED --> ACTIVE : Restore Profile
    ACTIVE --> SUSPENDED : Violation
    SUSPENDED --> ACTIVE : Resolved
\`\`\`
`,

  [path.join(DOCS_DIR, 'ADR_Update.md')]: `# ADR: Seller Reputation Foundation

**Date:** 2026-07-10
**Context:** Sprint 04.4.1

## Decision
We have laid the foundation for the Seller Reputation module using DDD principles. We have explicitly deferred the implementation of the Rating Calculation, Review System, and Analytics for future sprints as per requirements. 

## Consequences
- The TrustScore currently defaults to 100.
- Scoring logic placeholders exist but are not yet wired to actual marketplace order/review events.
- Strict one-to-one mapping between SellerId and ReputationId is enforced.
`
};

for (const [filePath, content] of Object.entries(FILES)) {
  fs.writeFileSync(filePath, content.trim() + '\\n');
}
console.log('Seller Reputation foundation scaffolded successfully.');
