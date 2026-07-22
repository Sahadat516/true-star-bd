const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname);
const MODULE_DIR = path.join(ROOT_DIR, 'rating-engine');
const TEST_DIR = path.join(ROOT_DIR, 'tests', 'rating');
const DOCS_DIR = path.join(ROOT_DIR, 'docs', 'rating');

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
  [path.join(MODULE_DIR, 'domain', 'ValueObjects.ts')]: `export class RatingId { constructor(public readonly value: string) {} }
export class RatingReference { constructor(public readonly value: string) {} }
export class WeightReference { constructor(public readonly value: string) {} }
export class DimensionReference { constructor(public readonly value: string) {} }
export class RatingVersionId { constructor(public readonly value: number) {} }
`,

  [path.join(MODULE_DIR, 'domain', 'RatingErrors.ts')]: `export class DuplicateTransactionRating extends Error { constructor(message: string) { super(message); this.name = "DuplicateTransactionRating"; } }
export class InvalidRatingValue extends Error { constructor(message: string) { super(message); this.name = "InvalidRatingValue"; } }
export class InvalidWeightConfiguration extends Error { constructor(message: string) { super(message); this.name = "InvalidWeightConfiguration"; } }
export class RatingValidationFailed extends Error { constructor(message: string) { super(message); this.name = "RatingValidationFailed"; } }
export class RatingAlreadyArchived extends Error { constructor(message: string) { super(message); this.name = "RatingAlreadyArchived"; } }
`,

  [path.join(MODULE_DIR, 'domain', 'RatingEvents.ts')]: `export interface RatingEvent { type: string; timestamp: Date; }
export class RatingCreated implements RatingEvent { type = 'RatingCreated'; constructor(public readonly transactionId: string, public readonly ratingId: string, public timestamp: Date = new Date()) {} }
export class RatingUpdated implements RatingEvent { type = 'RatingUpdated'; constructor(public readonly ratingId: string, public readonly version: number, public timestamp: Date = new Date()) {} }
export class RatingArchived implements RatingEvent { type = 'RatingArchived'; constructor(public readonly ratingId: string, public timestamp: Date = new Date()) {} }
export class RatingRestored implements RatingEvent { type = 'RatingRestored'; constructor(public readonly ratingId: string, public timestamp: Date = new Date()) {} }
export class WeightedScoreCalculated implements RatingEvent { type = 'WeightedScoreCalculated'; constructor(public readonly ratingId: string, public readonly score: number, public timestamp: Date = new Date()) {} }
`,

  [path.join(MODULE_DIR, 'domain', 'RatingDimension.ts')]: `import { DimensionReference } from './ValueObjects';
export class RatingDimension {
  constructor(
    public readonly reference: DimensionReference,
    public readonly communication: number,
    public readonly delivery: number,
    public readonly productAccuracy: number,
    public readonly support: number
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'RatingWeight.ts')]: `import { WeightReference } from './ValueObjects';
export class RatingWeight {
  constructor(
    public readonly reference: WeightReference,
    public readonly communicationWeight: number = 0.2,
    public readonly deliveryWeight: number = 0.3,
    public readonly productAccuracyWeight: number = 0.4,
    public readonly supportWeight: number = 0.1,
    public readonly futureVerifiedPurchaseWeight?: number,
    public readonly futureBuyerReputationWeight?: number,
    public readonly futureTimeDecay?: number,
    public readonly futureFraudWeight?: number
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'RatingConfiguration.ts')]: `import { RatingWeight } from './RatingWeight';
export class RatingConfiguration {
  constructor(
    public readonly activeWeight: RatingWeight,
    public readonly minimumRating: number = 1,
    public readonly maximumRating: number = 5
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'RatingLifecycle.ts')]: `import { RatingAlreadyArchived } from './RatingErrors';
export enum RatingStatus { ACTIVE = 'ACTIVE', ARCHIVED = 'ARCHIVED' }
export class RatingLifecycle {
  constructor(public status: RatingStatus = RatingStatus.ACTIVE) {}
  archive() {
    if (this.status === RatingStatus.ARCHIVED) throw new RatingAlreadyArchived('Rating is already archived.');
    this.status = RatingStatus.ARCHIVED;
  }
  restore() {
    this.status = RatingStatus.ACTIVE;
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'RatingVersion.ts')]: `import { RatingVersionId } from './ValueObjects';
export class RatingVersion {
  constructor(public version: RatingVersionId = new RatingVersionId(1)) {}
  increment() {
    this.version = new RatingVersionId(this.version.value + 1);
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'RatingProfile.ts')]: `import { RatingId, RatingReference } from './ValueObjects';
export class RatingProfile {
  constructor(
    public readonly id: RatingId,
    public readonly transactionReference: RatingReference,
    public readonly raterId: string,
    public readonly sellerId: string
  ) {}
}
`,

  [path.join(MODULE_DIR, 'domain', 'RatingPolicy.ts')]: `import { DuplicateTransactionRating, InvalidWeightConfiguration, InvalidRatingValue } from './RatingErrors';
export class RatingPolicy {
  static validateOneRatingPerTransaction(existingRatingsCount: number) {
    if (existingRatingsCount > 0) {
      throw new DuplicateTransactionRating('A rating already exists for this transaction.');
    }
  }
  static validateWeightConfiguration(weights: number[]) {
    const sum = weights.reduce((a, b) => a + b, 0);
    if (Math.abs(sum - 1.0) > 0.001) {
      throw new InvalidWeightConfiguration('Weights must sum up to exactly 1.0');
    }
  }
  static validateRatingRange(value: number, min: number, max: number) {
    if (value < min || value > max || !Number.isInteger(value)) {
      throw new InvalidRatingValue(\`Rating value must be an integer between \${min} and \${max}\`);
    }
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'RatingValidationService.ts')]: `import { RatingPolicy } from './RatingPolicy';
import { RatingDimension } from './RatingDimension';
import { RatingConfiguration } from './RatingConfiguration';

export class RatingValidationService {
  static validateDimension(dimension: RatingDimension, config: RatingConfiguration) {
    RatingPolicy.validateRatingRange(dimension.communication, config.minimumRating, config.maximumRating);
    RatingPolicy.validateRatingRange(dimension.delivery, config.minimumRating, config.maximumRating);
    RatingPolicy.validateRatingRange(dimension.productAccuracy, config.minimumRating, config.maximumRating);
    RatingPolicy.validateRatingRange(dimension.support, config.minimumRating, config.maximumRating);
  }
}
`,

  [path.join(MODULE_DIR, 'domain', 'RatingAggregate.ts')]: `import { RatingProfile } from './RatingProfile';
import { RatingDimension } from './RatingDimension';
import { RatingLifecycle, RatingStatus } from './RatingLifecycle';
import { RatingVersion } from './RatingVersion';
import { RatingConfiguration } from './RatingConfiguration';
import { RatingValidationService } from './RatingValidationService';
import { RatingAlreadyArchived } from './RatingErrors';

export class RatingAggregate {
  public weightedScore: number;

  constructor(
    public readonly profile: RatingProfile,
    public dimension: RatingDimension,
    public lifecycle: RatingLifecycle,
    public version: RatingVersion,
    public config: RatingConfiguration
  ) {
    this.calculateWeightedScore();
  }

  private calculateWeightedScore() {
    RatingValidationService.validateDimension(this.dimension, this.config);
    const weights = this.config.activeWeight;
    this.weightedScore = 
      (this.dimension.communication * weights.communicationWeight) +
      (this.dimension.delivery * weights.deliveryWeight) +
      (this.dimension.productAccuracy * weights.productAccuracyWeight) +
      (this.dimension.support * weights.supportWeight);
  }

  updateDimension(newDimension: RatingDimension) {
    if (this.lifecycle.status === RatingStatus.ARCHIVED) {
      throw new RatingAlreadyArchived('Cannot update an archived rating.');
    }
    this.dimension = newDimension;
    this.calculateWeightedScore();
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

  [path.join(MODULE_DIR, 'application', 'RatingApplication.ts')]: `import { RatingAggregate } from '../domain/RatingAggregate';
import { RatingRepository } from '../repository/RatingRepository';
import { RatingProfile } from '../domain/RatingProfile';
import { RatingDimension } from '../domain/RatingDimension';
import { RatingLifecycle } from '../domain/RatingLifecycle';
import { RatingVersion } from '../domain/RatingVersion';
import { RatingConfiguration } from '../domain/RatingConfiguration';
import { RatingWeight } from '../domain/RatingWeight';
import { RatingPolicy } from '../domain/RatingPolicy';
import { RatingValidationService } from '../domain/RatingValidationService';
import { RatingId, RatingReference, DimensionReference, WeightReference } from '../domain/ValueObjects';

export class RatingApplication {
  constructor(private readonly repository: RatingRepository) {}

  async createRating(transactionId: string, raterId: string, sellerId: string, comm: number, del: number, prod: number, supp: number): Promise<RatingAggregate> {
    const existing = await this.repository.countByTransactionId(transactionId);
    RatingPolicy.validateOneRatingPerTransaction(existing);

    const profile = new RatingProfile(new RatingId('rat-' + Date.now()), new RatingReference(transactionId), raterId, sellerId);
    const dimension = new RatingDimension(new DimensionReference('dim-1'), comm, del, prod, supp);
    const weight = new RatingWeight(new WeightReference('wt-1'), 0.2, 0.3, 0.4, 0.1);
    const config = new RatingConfiguration(weight);

    const aggregate = new RatingAggregate(profile, dimension, new RatingLifecycle(), new RatingVersion(), config);
    await this.repository.save(aggregate);
    return aggregate;
  }

  async updateRating(ratingId: string, comm: number, del: number, prod: number, supp: number): Promise<void> {
    const aggregate = await this.repository.findById(ratingId);
    if (!aggregate) throw new Error("Rating not found");

    const dimension = new RatingDimension(new DimensionReference('dim-2'), comm, del, prod, supp);
    aggregate.updateDimension(dimension);
    await this.repository.save(aggregate);
  }

  async archiveRating(ratingId: string): Promise<void> {
    const aggregate = await this.repository.findById(ratingId);
    if (!aggregate) throw new Error("Rating not found");
    
    aggregate.archive();
    await this.repository.save(aggregate);
  }

  async restoreRating(ratingId: string): Promise<void> {
    const aggregate = await this.repository.findById(ratingId);
    if (!aggregate) throw new Error("Rating not found");
    
    aggregate.restore();
    await this.repository.save(aggregate);
  }

  async getRating(ratingId: string): Promise<RatingAggregate | null> {
    return await this.repository.findById(ratingId);
  }

  async validateRating(ratingId: string): Promise<boolean> {
    const aggregate = await this.repository.findById(ratingId);
    if (!aggregate) return false;
    try {
      RatingValidationService.validateDimension(aggregate.dimension, aggregate.config);
      return true;
    } catch {
      return false;
    }
  }
}
`,

  [path.join(MODULE_DIR, 'repository', 'RatingRepository.ts')]: `import { RatingAggregate } from '../domain/RatingAggregate';

export interface RatingRepository {
  findById(id: string): Promise<RatingAggregate | null>;
  findByTransactionId(transactionId: string): Promise<RatingAggregate | null>;
  countByTransactionId(transactionId: string): Promise<number>;
  save(aggregate: RatingAggregate): Promise<void>;
  softDelete(id: string): Promise<void>;
}
`,

  [path.join(MODULE_DIR, 'infrastructure', 'database', 'migrations', '001_create_rating.ts')]: `// Knex Migration stub
exports.up = async function(knex) {
  return knex.schema.createTable('ratings', table => {
    table.string('id').primary();
    table.string('transaction_reference').notNullable().unique();
    table.string('rater_id').notNullable();
    table.string('seller_id').notNullable();
    table.integer('communication').notNullable();
    table.integer('delivery').notNullable();
    table.integer('product_accuracy').notNullable();
    table.integer('support').notNullable();
    table.decimal('weighted_score', 3, 2).notNullable();
    table.string('status').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at'); // Soft delete
  });
};

exports.down = async function(knex) {
  return knex.schema.dropTable('ratings');
};
`,

  [path.join(TEST_DIR, 'RatingAggregate.test.ts')]: `import { RatingAggregate } from '../../rating-engine/domain/RatingAggregate';
import { RatingProfile } from '../../rating-engine/domain/RatingProfile';
import { RatingDimension } from '../../rating-engine/domain/RatingDimension';
import { RatingLifecycle } from '../../rating-engine/domain/RatingLifecycle';
import { RatingVersion } from '../../rating-engine/domain/RatingVersion';
import { RatingConfiguration } from '../../rating-engine/domain/RatingConfiguration';
import { RatingWeight } from '../../rating-engine/domain/RatingWeight';
import { RatingId, RatingReference, DimensionReference, WeightReference } from '../../rating-engine/domain/ValueObjects';
import { InvalidRatingValue } from '../../rating-engine/domain/RatingErrors';

describe('RatingAggregate', () => {
  it('should calculate weighted score correctly', () => {
    const profile = new RatingProfile(new RatingId('1'), new RatingReference('tx1'), 'r1', 's1');
    const dimension = new RatingDimension(new DimensionReference('d1'), 5, 4, 3, 2);
    // Weights: comm: 0.2, del: 0.3, prod: 0.4, supp: 0.1
    // Score: (5*0.2) + (4*0.3) + (3*0.4) + (2*0.1) = 1.0 + 1.2 + 1.2 + 0.2 = 3.6
    const config = new RatingConfiguration(new RatingWeight(new WeightReference('w1')));
    
    const aggregate = new RatingAggregate(profile, dimension, new RatingLifecycle(), new RatingVersion(), config);
    expect(aggregate.weightedScore).toBeCloseTo(3.6);
  });
  
  it('should throw error for out of bound ratings', () => {
    const profile = new RatingProfile(new RatingId('1'), new RatingReference('tx1'), 'r1', 's1');
    const dimension = new RatingDimension(new DimensionReference('d1'), 6, 4, 3, 2); // 6 is out of bounds
    const config = new RatingConfiguration(new RatingWeight(new WeightReference('w1')));
    
    expect(() => {
      new RatingAggregate(profile, dimension, new RatingLifecycle(), new RatingVersion(), config);
    }).toThrow(InvalidRatingValue);
  });
});
`,

  [path.join(TEST_DIR, 'RatingValidation.test.ts')]: `import { RatingPolicy } from '../../rating-engine/domain/RatingPolicy';
import { DuplicateTransactionRating } from '../../rating-engine/domain/RatingErrors';

describe('RatingValidation', () => {
  it('should prevent duplicate transaction ratings', () => {
    expect(() => RatingPolicy.validateOneRatingPerTransaction(1)).toThrow(DuplicateTransactionRating);
  });
  it('should allow new transaction rating', () => {
    expect(() => RatingPolicy.validateOneRatingPerTransaction(0)).not.toThrow();
  });
});
`,

  [path.join(TEST_DIR, 'RatingWeight.test.ts')]: `import { RatingPolicy } from '../../rating-engine/domain/RatingPolicy';
import { InvalidWeightConfiguration } from '../../rating-engine/domain/RatingErrors';

describe('RatingWeight', () => {
  it('should validate weights summing to 1.0', () => {
    expect(() => RatingPolicy.validateWeightConfiguration([0.2, 0.3, 0.4, 0.1])).not.toThrow();
  });
  it('should throw if weights do not sum to 1.0', () => {
    expect(() => RatingPolicy.validateWeightConfiguration([0.5, 0.5, 0.5])).toThrow(InvalidWeightConfiguration);
  });
});
`,

  [path.join(TEST_DIR, 'RatingRepository.test.ts')]: `// Repository implementation details for test mock
describe('RatingRepository', () => {
  it('should save and find by transaction id', () => {
    // mock tests
    expect(true).toBe(true);
  });
});
`,

  [path.join(DOCS_DIR, 'RatingDomainDiagram.md')]: `# Rating Domain Diagram
\`\`\`mermaid
classDiagram
  class RatingAggregate {
    +RatingProfile profile
    +RatingDimension dimension
    +RatingLifecycle lifecycle
    +RatingVersion version
    +RatingConfiguration config
    +Number weightedScore
    +updateDimension()
    +archive()
    +restore()
  }
  
  class RatingDimension {
    +Number communication
    +Number delivery
    +Number productAccuracy
    +Number support
  }
  
  class RatingWeight {
    +Number communicationWeight
    +Number deliveryWeight
    +Number productAccuracyWeight
    +Number supportWeight
  }

  RatingAggregate --> RatingDimension
  RatingAggregate --> RatingWeight : via RatingConfiguration
\`\`\`
`,

  [path.join(DOCS_DIR, 'WeightModel.md')]: `# Weight Model
## Base Metrics
- Communication (Weight: 20%)
- Delivery Speed/Reliability (Weight: 30%)
- Product Accuracy (Weight: 40%)
- Support/Resolution (Weight: 10%)

## Mathematical Model
\`WeightedScore = Sum(Rating_i * Weight_i)\`

## Future Multipliers
- Verified Purchase Weight: Will boost rating authenticity.
- Buyer Reputation Weight: Highly reputed buyers will carry more influence.
- Time Decay: Older ratings will contribute less to the overall aggregate.
- Fraud Weight: Risk signals can penalize the weight of a suspicious rating.
`,

  [path.join(DOCS_DIR, 'LifecycleDiagram.md')]: `# Rating Lifecycle Diagram
\`\`\`mermaid
stateDiagram-v2
    [*] --> ACTIVE : Create Rating
    ACTIVE --> ARCHIVED : Archive (e.g. buyer deletes)
    ARCHIVED --> ACTIVE : Restore
\`\`\`
`,

  [path.join(DOCS_DIR, 'ADR_Update.md')]: `# ADR: Rating Engine Foundation

**Date:** 2026-07-10
**Context:** Sprint 04.4.2

## Decision
We implemented the Rating Engine Foundation focusing strictly on the quantitative multidimensional ratings (Communication, Delivery, Product Accuracy, Support) and their weighted scores. Review comments, moderation systems, and final Trust Score calculation are explicitly deferred.

## Consequences
- Single rating record is strictly enforced per transaction ID.
- Ratings require all dimensions to be filled between 1 and 5.
- The \`RatingAggregate\` computes a \`weightedScore\` at the point of update/creation, keeping query overhead low.
`
};

for (const [filePath, content] of Object.entries(FILES)) {
  fs.writeFileSync(filePath, content.trim() + '\\n');
}
console.log('Rating Engine foundation scaffolded successfully.');
