const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname);
const REVIEW_DIR = path.join(ROOT_DIR, 'review');
const MODERATION_DIR = path.join(ROOT_DIR, 'moderation');
const TEST_REVIEW_DIR = path.join(ROOT_DIR, 'tests', 'review');
const TEST_MODERATION_DIR = path.join(ROOT_DIR, 'tests', 'moderation');
const DOCS_REVIEW_DIR = path.join(ROOT_DIR, 'docs', 'review');

const DIRS = [
  path.join(REVIEW_DIR, 'domain'),
  path.join(REVIEW_DIR, 'application'),
  path.join(REVIEW_DIR, 'repository'),
  path.join(REVIEW_DIR, 'infrastructure', 'database', 'migrations'),
  path.join(MODERATION_DIR, 'domain'),
  path.join(MODERATION_DIR, 'application'),
  path.join(MODERATION_DIR, 'repository'),
  path.join(MODERATION_DIR, 'infrastructure', 'database', 'migrations'),
  TEST_REVIEW_DIR,
  TEST_MODERATION_DIR,
  DOCS_REVIEW_DIR
];

DIRS.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

const FILES = {
  [path.join(REVIEW_DIR, 'domain', 'ValueObjects.ts')]: `export class ReviewId { constructor(public readonly value: string) {} }
export class ContentReference { constructor(public readonly value: string) {} }
export class ReviewVersionId { constructor(public readonly value: number) {} }
export class OrderReference { constructor(public readonly value: string) {} }
export class RatingReference { constructor(public readonly value: string) {} }
export class SellerReplyReference { constructor(public readonly value: string) {} }
`,

  [path.join(REVIEW_DIR, 'domain', 'ReviewErrors.ts')]: `export class DuplicateReview extends Error { constructor(message: string) { super(message); this.name = "DuplicateReview"; } }
export class InvalidReviewContent extends Error { constructor(message: string) { super(message); this.name = "InvalidReviewContent"; } }
export class InvalidSellerReply extends Error { constructor(message: string) { super(message); this.name = "InvalidSellerReply"; } }
export class ReviewValidationFailed extends Error { constructor(message: string) { super(message); this.name = "ReviewValidationFailed"; } }
`,

  [path.join(REVIEW_DIR, 'domain', 'ReviewEvents.ts')]: `export interface ReviewEvent { type: string; timestamp: Date; }
export class ReviewCreated implements ReviewEvent { type = 'ReviewCreated'; constructor(public readonly reviewId: string, public timestamp: Date = new Date()) {} }
export class ReviewUpdated implements ReviewEvent { type = 'ReviewUpdated'; constructor(public readonly reviewId: string, public readonly version: number, public timestamp: Date = new Date()) {} }
export class SellerReplied implements ReviewEvent { type = 'SellerReplied'; constructor(public readonly reviewId: string, public readonly replyId: string, public timestamp: Date = new Date()) {} }
export class ReviewReported implements ReviewEvent { type = 'ReviewReported'; constructor(public readonly reviewId: string, public readonly reporterId: string, public timestamp: Date = new Date()) {} }
export class ReviewArchived implements ReviewEvent { type = 'ReviewArchived'; constructor(public readonly reviewId: string, public timestamp: Date = new Date()) {} }
`,

  [path.join(REVIEW_DIR, 'domain', 'ReviewLifecycle.ts')]: `export enum ReviewStatus { PENDING = 'PENDING', ACTIVE = 'ACTIVE', ARCHIVED = 'ARCHIVED', REJECTED = 'REJECTED' }
export class ReviewLifecycle {
  constructor(public status: ReviewStatus = ReviewStatus.PENDING) {}
  activate() { this.status = ReviewStatus.ACTIVE; }
  archive() { this.status = ReviewStatus.ARCHIVED; }
  restore() { this.status = ReviewStatus.ACTIVE; }
  reject() { this.status = ReviewStatus.REJECTED; }
}
`,

  [path.join(REVIEW_DIR, 'domain', 'ReviewVersion.ts')]: `import { ReviewVersionId } from './ValueObjects';
export class ReviewVersion {
  constructor(public version: ReviewVersionId = new ReviewVersionId(1)) {}
  increment() { this.version = new ReviewVersionId(this.version.value + 1); }
}
`,

  [path.join(REVIEW_DIR, 'domain', 'ReviewProfile.ts')]: `import { ReviewId, OrderReference, RatingReference } from './ValueObjects';
export class ReviewProfile {
  constructor(
    public readonly id: ReviewId,
    public readonly orderReference: OrderReference,
    public readonly ratingReference: RatingReference,
    public readonly raterId: string,
    public readonly sellerId: string
  ) {}
}
`,

  [path.join(REVIEW_DIR, 'domain', 'ReviewContent.ts')]: `import { ContentReference, SellerReplyReference } from './ValueObjects';
import { InvalidReviewContent } from './ReviewErrors';

export class ReviewContent {
  public title: string;
  public body: string;
  public sellerReply?: SellerReplyReference;
  public futureMediaAttachments: string[] = [];
  
  constructor(title: string, body: string, sellerReply?: SellerReplyReference) {
    this.title = title;
    this.body = body;
    this.sellerReply = sellerReply;
  }

  update(title: string, body: string) {
    this.title = title;
    this.body = body;
  }

  addSellerReply(reply: SellerReplyReference) {
    this.sellerReply = reply;
  }
}
`,

  [path.join(REVIEW_DIR, 'domain', 'ReviewMetadata.ts')]: `export class ReviewMetadata {
  public helpfulCount: number = 0;
  public reportCount: number = 0;
  public futureAIFlags: string[] = [];
  public futureSpamSignals: string[] = [];

  incrementHelpful() { this.helpfulCount++; }
  incrementReport() { this.reportCount++; }
}
`,

  [path.join(REVIEW_DIR, 'domain', 'ReviewPolicy.ts')]: `import { DuplicateReview, InvalidReviewContent, InvalidSellerReply } from './ReviewErrors';
import { ReviewContent } from './ReviewContent';

export class ReviewPolicy {
  static validateOneReviewPerOrder(existingReviewsCount: number) {
    if (existingReviewsCount > 0) {
      throw new DuplicateReview('A review already exists for this order.');
    }
  }

  static validateReviewLength(content: ReviewContent) {
    if (content.title.length < 3 || content.title.length > 100) {
      throw new InvalidReviewContent('Title must be between 3 and 100 characters.');
    }
    if (content.body.length < 10 || content.body.length > 2000) {
      throw new InvalidReviewContent('Body must be between 10 and 2000 characters.');
    }
  }

  static validateOneReplyPerReview(existingReply?: any) {
    if (existingReply) {
      throw new InvalidSellerReply('A seller reply already exists for this review.');
    }
  }
}
`,

  [path.join(REVIEW_DIR, 'domain', 'ReviewValidationService.ts')]: `import { ReviewPolicy } from './ReviewPolicy';
import { ReviewContent } from './ReviewContent';

export class ReviewValidationService {
  static validateContent(content: ReviewContent) {
    ReviewPolicy.validateReviewLength(content);
  }
}
`,

  [path.join(REVIEW_DIR, 'domain', 'ReviewAggregate.ts')]: `import { ReviewProfile } from './ReviewProfile';
import { ReviewContent } from './ReviewContent';
import { ReviewMetadata } from './ReviewMetadata';
import { ReviewLifecycle } from './ReviewLifecycle';
import { ReviewVersion } from './ReviewVersion';
import { ReviewValidationService } from './ReviewValidationService';
import { SellerReplyReference } from './ValueObjects';
import { InvalidSellerReply } from './ReviewErrors';

export class ReviewAggregate {
  constructor(
    public readonly profile: ReviewProfile,
    public content: ReviewContent,
    public metadata: ReviewMetadata,
    public lifecycle: ReviewLifecycle,
    public version: ReviewVersion
  ) {
    ReviewValidationService.validateContent(this.content);
  }

  updateContent(title: string, body: string) {
    this.content.update(title, body);
    ReviewValidationService.validateContent(this.content);
    this.version.increment();
  }

  addSellerReply(reply: SellerReplyReference) {
    if (this.content.sellerReply) {
      throw new InvalidSellerReply('A seller reply already exists.');
    }
    this.content.addSellerReply(reply);
    this.version.increment();
  }

  report() {
    this.metadata.incrementReport();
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

  [path.join(REVIEW_DIR, 'application', 'ReviewApplication.ts')]: `import { ReviewAggregate } from '../domain/ReviewAggregate';
import { ReviewRepository } from '../repository/ReviewRepository';
import { ReviewProfile } from '../domain/ReviewProfile';
import { ReviewContent } from '../domain/ReviewContent';
import { ReviewMetadata } from '../domain/ReviewMetadata';
import { ReviewLifecycle } from '../domain/ReviewLifecycle';
import { ReviewVersion } from '../domain/ReviewVersion';
import { ReviewPolicy } from '../domain/ReviewPolicy';
import { ReviewId, OrderReference, RatingReference, SellerReplyReference } from '../domain/ValueObjects';
import { ReviewCreated, ReviewUpdated, SellerReplied, ReviewReported, ReviewArchived } from '../domain/ReviewEvents';

export class ReviewApplication {
  constructor(private readonly repository: ReviewRepository) {}

  async createReview(orderId: string, ratingId: string, raterId: string, sellerId: string, title: string, body: string): Promise<ReviewAggregate> {
    const existing = await this.repository.countByOrderId(orderId);
    ReviewPolicy.validateOneReviewPerOrder(existing);

    const profile = new ReviewProfile(new ReviewId('rev-' + Date.now()), new OrderReference(orderId), new RatingReference(ratingId), raterId, sellerId);
    const content = new ReviewContent(title, body);
    const metadata = new ReviewMetadata();
    
    const aggregate = new ReviewAggregate(profile, content, metadata, new ReviewLifecycle(), new ReviewVersion());
    await this.repository.save(aggregate);
    // emit ReviewCreated
    return aggregate;
  }

  async updateReview(reviewId: string, title: string, body: string): Promise<void> {
    const aggregate = await this.repository.findById(reviewId);
    if (!aggregate) throw new Error("Review not found");

    aggregate.updateContent(title, body);
    await this.repository.save(aggregate);
    // emit ReviewUpdated
  }

  async replyToReview(reviewId: string, sellerId: string, replyContent: string): Promise<void> {
    const aggregate = await this.repository.findById(reviewId);
    if (!aggregate) throw new Error("Review not found");
    if (aggregate.profile.sellerId !== sellerId) throw new Error("Unauthorized");

    aggregate.addSellerReply(new SellerReplyReference('rep-' + Date.now()));
    await this.repository.save(aggregate);
    // emit SellerReplied
  }

  async reportReview(reviewId: string, reporterId: string): Promise<void> {
    const aggregate = await this.repository.findById(reviewId);
    if (!aggregate) throw new Error("Review not found");

    aggregate.report();
    await this.repository.save(aggregate);
    // emit ReviewReported
  }

  async archiveReview(reviewId: string): Promise<void> {
    const aggregate = await this.repository.findById(reviewId);
    if (!aggregate) throw new Error("Review not found");
    
    aggregate.archive();
    await this.repository.save(aggregate);
    // emit ReviewArchived
  }

  async restoreReview(reviewId: string): Promise<void> {
    const aggregate = await this.repository.findById(reviewId);
    if (!aggregate) throw new Error("Review not found");
    
    aggregate.restore();
    await this.repository.save(aggregate);
  }
}
`,

  [path.join(REVIEW_DIR, 'repository', 'ReviewRepository.ts')]: `import { ReviewAggregate } from '../domain/ReviewAggregate';

export interface ReviewRepository {
  findById(id: string): Promise<ReviewAggregate | null>;
  findByOrderId(orderId: string): Promise<ReviewAggregate | null>;
  countByOrderId(orderId: string): Promise<number>;
  save(aggregate: ReviewAggregate): Promise<void>;
  softDelete(id: string): Promise<void>;
}
`,

  [path.join(REVIEW_DIR, 'infrastructure', 'database', 'migrations', '001_create_review.ts')]: `exports.up = async function(knex) {
  return knex.schema.createTable('reviews', table => {
    table.string('id').primary();
    table.string('order_reference').notNullable().unique();
    table.string('rating_reference').notNullable();
    table.string('rater_id').notNullable();
    table.string('seller_id').notNullable();
    table.string('title').notNullable();
    table.text('body').notNullable();
    table.string('seller_reply_reference');
    table.integer('helpful_count').notNullable().defaultTo(0);
    table.integer('report_count').notNullable().defaultTo(0);
    table.string('status').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at'); // Soft delete
  });
};

exports.down = async function(knex) {
  return knex.schema.dropTable('reviews');
};
`,

  [path.join(MODERATION_DIR, 'domain', 'ValueObjects.ts')]: `export class ModerationId { constructor(public readonly value: string) {} }
export class DecisionReference { constructor(public readonly value: string) {} }
export class TargetReference { constructor(public readonly value: string) {} }
`,

  [path.join(MODERATION_DIR, 'domain', 'ModerationErrors.ts')]: `export class ModerationAlreadyCompleted extends Error { constructor(message: string) { super(message); this.name = "ModerationAlreadyCompleted"; } }
export class InvalidModerationStateTransition extends Error { constructor(message: string) { super(message); this.name = "InvalidModerationStateTransition"; } }
`,

  [path.join(MODERATION_DIR, 'domain', 'ModerationEvents.ts')]: `export interface ModerationEvent { type: string; timestamp: Date; }
export class ModerationStarted implements ModerationEvent { type = 'ModerationStarted'; constructor(public readonly moderationId: string, public timestamp: Date = new Date()) {} }
export class ModerationCompleted implements ModerationEvent { type = 'ModerationCompleted'; constructor(public readonly moderationId: string, public readonly decision: string, public timestamp: Date = new Date()) {} }
`,

  [path.join(MODERATION_DIR, 'domain', 'ModerationCase.ts')]: `import { ModerationId, TargetReference } from './ValueObjects';

export enum ModerationState { PENDING = 'PENDING', IN_REVIEW = 'IN_REVIEW', APPROVED = 'APPROVED', REJECTED = 'REJECTED', ESCALATED = 'ESCALATED', ARCHIVED = 'ARCHIVED' }

export class ModerationCase {
  constructor(
    public readonly id: ModerationId,
    public readonly targetReference: TargetReference,
    public readonly reason: string,
    public state: ModerationState = ModerationState.PENDING,
    public createdAt: Date = new Date()
  ) {}

  startReview() {
    if (this.state !== ModerationState.PENDING && this.state !== ModerationState.ESCALATED) {
      throw new Error('Invalid state transition to IN_REVIEW');
    }
    this.state = ModerationState.IN_REVIEW;
  }
}
`,

  [path.join(MODERATION_DIR, 'domain', 'ModerationDecision.ts')]: `import { DecisionReference, ModerationId } from './ValueObjects';

export class ModerationDecision {
  constructor(
    public readonly id: DecisionReference,
    public readonly moderationId: ModerationId,
    public readonly moderatorId: string,
    public readonly action: 'APPROVE' | 'REJECT' | 'ESCALATE',
    public readonly notes: string,
    public readonly timestamp: Date = new Date()
  ) {}
}
`,

  [path.join(MODERATION_DIR, 'domain', 'ModerationPolicy.ts')]: `import { ModerationState } from './ModerationCase';
import { InvalidModerationStateTransition, ModerationAlreadyCompleted } from './ModerationErrors';

export class ModerationPolicy {
  static validateDecisionTransition(currentState: ModerationState) {
    if (currentState === ModerationState.APPROVED || currentState === ModerationState.REJECTED || currentState === ModerationState.ARCHIVED) {
      throw new ModerationAlreadyCompleted('Moderation case is already in a terminal state.');
    }
  }
}
`,

  [path.join(MODERATION_DIR, 'domain', 'ModerationQueue.ts')]: `import { ModerationCase } from './ModerationCase';

export class ModerationQueue {
  private queue: ModerationCase[] = [];

  enqueue(modCase: ModerationCase) {
    this.queue.push(modCase);
    this.queue.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  dequeue(): ModerationCase | undefined {
    return this.queue.shift();
  }

  getPendingCases(): ModerationCase[] {
    return this.queue.filter(c => c.state === 'PENDING');
  }
}
`,

  [path.join(MODERATION_DIR, 'domain', 'ModerationAggregate.ts')]: `import { ModerationCase, ModerationState } from './ModerationCase';
import { ModerationDecision } from './ModerationDecision';
import { ModerationPolicy } from './ModerationPolicy';
import { ModerationId, DecisionReference } from './ValueObjects';

export class ModerationAggregate {
  public decisions: ModerationDecision[] = [];

  constructor(public readonly modCase: ModerationCase) {}

  startReview() {
    this.modCase.startReview();
  }

  submitDecision(moderatorId: string, action: 'APPROVE' | 'REJECT' | 'ESCALATE', notes: string) {
    ModerationPolicy.validateDecisionTransition(this.modCase.state);

    const decision = new ModerationDecision(new DecisionReference('dec-' + Date.now()), this.modCase.id, moderatorId, action, notes);
    this.decisions.push(decision);

    if (action === 'APPROVE') this.modCase.state = ModerationState.APPROVED;
    else if (action === 'REJECT') this.modCase.state = ModerationState.REJECTED;
    else if (action === 'ESCALATE') this.modCase.state = ModerationState.ESCALATED;
  }

  archive() {
    this.modCase.state = ModerationState.ARCHIVED;
  }
}
`,

  [path.join(MODERATION_DIR, 'application', 'ModerationApplication.ts')]: `import { ModerationAggregate } from '../domain/ModerationAggregate';
import { ModerationRepository } from '../repository/ModerationRepository';
import { ModerationCase } from '../domain/ModerationCase';
import { ModerationId, TargetReference } from '../domain/ValueObjects';

export class ModerationApplication {
  constructor(private readonly repository: ModerationRepository) {}

  async createModerationCase(targetId: string, reason: string): Promise<ModerationAggregate> {
    const modCase = new ModerationCase(new ModerationId('mod-' + Date.now()), new TargetReference(targetId), reason);
    const aggregate = new ModerationAggregate(modCase);
    await this.repository.save(aggregate);
    // emit ModerationStarted
    return aggregate;
  }

  async submitModerationDecision(moderationId: string, moderatorId: string, action: 'APPROVE' | 'REJECT' | 'ESCALATE', notes: string): Promise<void> {
    const aggregate = await this.repository.findById(moderationId);
    if (!aggregate) throw new Error("Moderation case not found");

    aggregate.submitDecision(moderatorId, action, notes);
    await this.repository.save(aggregate);
    // emit ModerationCompleted
  }
}
`,

  [path.join(MODERATION_DIR, 'repository', 'ModerationRepository.ts')]: `import { ModerationAggregate } from '../domain/ModerationAggregate';

export interface ModerationRepository {
  findById(id: string): Promise<ModerationAggregate | null>;
  save(aggregate: ModerationAggregate): Promise<void>;
  findPending(): Promise<ModerationAggregate[]>;
}
`,

  [path.join(MODERATION_DIR, 'infrastructure', 'database', 'migrations', '001_create_moderation.ts')]: `exports.up = async function(knex) {
  return knex.schema.createTable('moderation_cases', table => {
    table.string('id').primary();
    table.string('target_reference').notNullable();
    table.string('reason').notNullable();
    table.string('state').notNullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
};

exports.down = async function(knex) {
  return knex.schema.dropTable('moderation_cases');
};
`,

  [path.join(TEST_REVIEW_DIR, 'ReviewAggregate.test.ts')]: `import { ReviewAggregate } from '../../review/domain/ReviewAggregate';
import { ReviewProfile } from '../../review/domain/ReviewProfile';
import { ReviewContent } from '../../review/domain/ReviewContent';
import { ReviewMetadata } from '../../review/domain/ReviewMetadata';
import { ReviewLifecycle } from '../../review/domain/ReviewLifecycle';
import { ReviewVersion } from '../../review/domain/ReviewVersion';
import { ReviewId, OrderReference, RatingReference, SellerReplyReference } from '../../review/domain/ValueObjects';
import { InvalidReviewContent, InvalidSellerReply } from '../../review/domain/ReviewErrors';

describe('ReviewAggregate', () => {
  it('should create and validate review', () => {
    const profile = new ReviewProfile(new ReviewId('1'), new OrderReference('ord1'), new RatingReference('rat1'), 'r1', 's1');
    const content = new ReviewContent('Great', 'This was a great experience.');
    const aggregate = new ReviewAggregate(profile, content, new ReviewMetadata(), new ReviewLifecycle(), new ReviewVersion());
    expect(aggregate.content.title).toBe('Great');
  });

  it('should throw on invalid content', () => {
    const profile = new ReviewProfile(new ReviewId('1'), new OrderReference('ord1'), new RatingReference('rat1'), 'r1', 's1');
    const content = new ReviewContent('Hi', 'Too short');
    expect(() => {
      new ReviewAggregate(profile, content, new ReviewMetadata(), new ReviewLifecycle(), new ReviewVersion());
    }).toThrow(InvalidReviewContent);
  });
  
  it('should prevent multiple seller replies', () => {
    const profile = new ReviewProfile(new ReviewId('1'), new OrderReference('ord1'), new RatingReference('rat1'), 'r1', 's1');
    const content = new ReviewContent('Great', 'This was a great experience.');
    const aggregate = new ReviewAggregate(profile, content, new ReviewMetadata(), new ReviewLifecycle(), new ReviewVersion());
    
    aggregate.addSellerReply(new SellerReplyReference('rep1'));
    expect(() => {
      aggregate.addSellerReply(new SellerReplyReference('rep2'));
    }).toThrow(InvalidSellerReply);
  });
});
`,

  [path.join(TEST_MODERATION_DIR, 'ModerationAggregate.test.ts')]: `import { ModerationAggregate } from '../../moderation/domain/ModerationAggregate';
import { ModerationCase, ModerationState } from '../../moderation/domain/ModerationCase';
import { ModerationId, TargetReference } from '../../moderation/domain/ValueObjects';
import { ModerationAlreadyCompleted } from '../../moderation/domain/ModerationErrors';

describe('ModerationAggregate', () => {
  it('should process decision and change state', () => {
    const modCase = new ModerationCase(new ModerationId('m1'), new TargetReference('t1'), 'Spam');
    const aggregate = new ModerationAggregate(modCase);
    
    aggregate.startReview();
    expect(aggregate.modCase.state).toBe(ModerationState.IN_REVIEW);
    
    aggregate.submitDecision('mod1', 'REJECT', 'Confirmed spam');
    expect(aggregate.modCase.state).toBe(ModerationState.REJECTED);
  });
  
  it('should throw if decision submitted on terminal state', () => {
    const modCase = new ModerationCase(new ModerationId('m1'), new TargetReference('t1'), 'Spam');
    const aggregate = new ModerationAggregate(modCase);
    aggregate.submitDecision('mod1', 'APPROVE', 'Looks good');
    
    expect(() => {
      aggregate.submitDecision('mod2', 'REJECT', 'Wait, it is spam');
    }).toThrow(ModerationAlreadyCompleted);
  });
});
`,

  [path.join(DOCS_REVIEW_DIR, 'ReviewDomainDiagram.md')]: `# Review Domain Diagram
\`\`\`mermaid
classDiagram
  class ReviewAggregate {
    +ReviewProfile profile
    +ReviewContent content
    +ReviewMetadata metadata
    +ReviewLifecycle lifecycle
    +ReviewVersion version
    +updateContent()
    +addSellerReply()
    +report()
    +archive()
  }
\`\`\`
`,

  [path.join(DOCS_REVIEW_DIR, 'ModerationQueueDiagram.md')]: `# Moderation Queue Diagram
\`\`\`mermaid
stateDiagram-v2
    [*] --> PENDING : Create Case
    PENDING --> IN_REVIEW : Assign Moderator
    IN_REVIEW --> APPROVED : Approve
    IN_REVIEW --> REJECTED : Reject
    IN_REVIEW --> ESCALATED : Escalate
    ESCALATED --> IN_REVIEW : Re-assign
\`\`\`
`,

  [path.join(DOCS_REVIEW_DIR, 'LifecycleDiagram.md')]: `# Review Lifecycle Diagram
\`\`\`mermaid
stateDiagram-v2
    [*] --> PENDING : Create
    PENDING --> ACTIVE : Approved (or Auto-approve)
    ACTIVE --> ARCHIVED : User Deletes
    ACTIVE --> REJECTED : Moderation Rejects
\`\`\`
`,

  [path.join(DOCS_REVIEW_DIR, 'ADR_Update.md')]: `# ADR: Review & Moderation Foundation

**Date:** 2026-07-11
**Context:** Sprint 04.4.3

## Decision
Implemented Review and Moderation domains as distinct bounded contexts within the Phase 4 Review & Moderation Foundation sprint. Moderation is generalized (using TargetReference) so it can apply to Reviews, Seller Profiles, or future entities. AI moderation and Media attachments are explicitly deferred.

## Consequences
- Review limits are enforced (1 review per completed order, 1 seller reply per review).
- Moderation relies on a ModerationQueue and handles state transitions explicitly.
- Performance characteristics assumed based on CQRS and basic indexed queries (no N+1 queries).
`
};

for (const [filePath, content] of Object.entries(FILES)) {
  fs.writeFileSync(filePath, content.trim() + '\\n');
}
console.log('Review & Moderation Foundation scaffolded successfully.');
