const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname);
const NOTIF_DIR = path.join(ROOT_DIR, 'seller-notifications');
const ACT_DIR = path.join(ROOT_DIR, 'seller-activity');
const TEST_DIR = path.join(ROOT_DIR, 'tests', 'notifications');
const DOCS_DIR = path.join(ROOT_DIR, 'docs', 'notifications');

const DIRS = [
  path.join(NOTIF_DIR, 'domain'),
  path.join(NOTIF_DIR, 'application'),
  path.join(NOTIF_DIR, 'repository'),
  path.join(NOTIF_DIR, 'infrastructure', 'database', 'migrations'),
  path.join(ACT_DIR, 'domain'),
  path.join(ACT_DIR, 'application'),
  path.join(ACT_DIR, 'repository'),
  path.join(ACT_DIR, 'infrastructure', 'database', 'migrations'),
  TEST_DIR,
  DOCS_DIR
];

DIRS.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

const FILES = {
  [path.join(NOTIF_DIR, 'domain', 'ValueObjects.ts')]: `export class NotificationId { constructor(public readonly value: string) {} }
export class InboxId { constructor(public readonly value: string) {} }
export class PreferenceId { constructor(public readonly value: string) {} }
export class SellerReference { constructor(public readonly value: string) {} }
export class NotificationVersionId { constructor(public readonly value: number) {} }
`,

  [path.join(NOTIF_DIR, 'domain', 'NotificationErrors.ts')]: `export class NotificationAlreadyExists extends Error { constructor(message: string) { super(message); this.name = "NotificationAlreadyExists"; } }
export class DuplicateNotification extends Error { constructor(message: string) { super(message); this.name = "DuplicateNotification"; } }
export class InvalidPriority extends Error { constructor(message: string) { super(message); this.name = "InvalidPriority"; } }
export class NotificationValidationFailed extends Error { constructor(message: string) { super(message); this.name = "NotificationValidationFailed"; } }
`,

  [path.join(NOTIF_DIR, 'domain', 'NotificationEvents.ts')]: `export interface NotificationEvent { type: string; timestamp: Date; }
export class NotificationCreated implements NotificationEvent { type = 'NotificationCreated'; constructor(public readonly notificationId: string, public timestamp: Date = new Date()) {} }
export class NotificationRead implements NotificationEvent { type = 'NotificationRead'; constructor(public readonly notificationId: string, public timestamp: Date = new Date()) {} }
export class NotificationArchived implements NotificationEvent { type = 'NotificationArchived'; constructor(public readonly notificationId: string, public timestamp: Date = new Date()) {} }
`,

  [path.join(NOTIF_DIR, 'domain', 'Lifecycle.ts')]: `export enum NotificationStatus { ACTIVE = 'ACTIVE', ARCHIVED = 'ARCHIVED' }
export class Lifecycle {
  constructor(public status: NotificationStatus = NotificationStatus.ACTIVE) {}
  archive() { this.status = NotificationStatus.ARCHIVED; }
  restore() { this.status = NotificationStatus.ACTIVE; }
}
`,

  [path.join(NOTIF_DIR, 'domain', 'Version.ts')]: `import { NotificationVersionId } from './ValueObjects';
export class Version {
  constructor(public version: NotificationVersionId = new NotificationVersionId(1)) {}
  increment() { this.version = new NotificationVersionId(this.version.value + 1); }
}
`,

  [path.join(NOTIF_DIR, 'domain', 'NotificationProfile.ts')]: `import { SellerReference, InboxId } from './ValueObjects';
export class NotificationProfile {
  constructor(
    public readonly sellerReference: SellerReference,
    public readonly inboxId: InboxId
  ) {}
}
`,

  [path.join(NOTIF_DIR, 'domain', 'NotificationCategory.ts')]: `export enum NotificationCategory { SYSTEM = 'SYSTEM', ORDER = 'ORDER', PROMOTION = 'PROMOTION', ALERT = 'ALERT' }`,

  [path.join(NOTIF_DIR, 'domain', 'NotificationPreference.ts')]: `import { PreferenceId, SellerReference } from './ValueObjects';
export class NotificationPreference {
  constructor(
    public readonly id: PreferenceId,
    public readonly sellerReference: SellerReference,
    public emailEnabled: boolean = true,
    public pushEnabled: boolean = true
  ) {}
}
`,

  [path.join(NOTIF_DIR, 'domain', 'InboxItem.ts')]: `import { NotificationId } from './ValueObjects';
import { NotificationCategory } from './NotificationCategory';

export class InboxItem {
  public isRead: boolean = false;
  public futureWorkflowTasks: string[] = [];
  public futureAIRecommendations: string[] = [];
  public futureMentions: string[] = [];
  public futureBroadcasts: string[] = [];

  constructor(
    public readonly id: NotificationId,
    public title: string,
    public body: string,
    public category: NotificationCategory,
    public priority: number,
    public timestamp: Date = new Date()
  ) {}

  markAsRead() {
    this.isRead = true;
  }
}
`,

  [path.join(NOTIF_DIR, 'domain', 'NotificationPolicy.ts')]: `import { InvalidPriority, DuplicateNotification } from './NotificationErrors';
import { InboxItem } from './InboxItem';

export class NotificationPolicy {
  static validatePriority(priority: number) {
    if (priority < 1 || priority > 5) {
      throw new InvalidPriority('Priority must be between 1 (Low) and 5 (Critical)');
    }
  }

  static preventDuplicate(items: InboxItem[], newItem: InboxItem) {
    if (items.some(i => i.title === newItem.title && Math.abs(i.timestamp.getTime() - newItem.timestamp.getTime()) < 60000)) {
      throw new DuplicateNotification('A similar notification was recently created.');
    }
  }
}
`,

  [path.join(NOTIF_DIR, 'domain', 'NotificationValidationService.ts')]: `import { NotificationPolicy } from './NotificationPolicy';
import { InboxItem } from './InboxItem';

export class NotificationValidationService {
  static validate(item: InboxItem) {
    NotificationPolicy.validatePriority(item.priority);
  }
}
`,

  [path.join(NOTIF_DIR, 'domain', 'NotificationAggregate.ts')]: `import { NotificationProfile } from './NotificationProfile';
import { InboxItem } from './InboxItem';
import { Lifecycle } from './Lifecycle';
import { Version } from './Version';
import { NotificationValidationService } from './NotificationValidationService';

export class NotificationAggregate {
  constructor(
    public readonly profile: NotificationProfile,
    public item: InboxItem,
    public lifecycle: Lifecycle,
    public version: Version
  ) {
    NotificationValidationService.validate(this.item);
  }

  markAsRead() {
    this.item.markAsRead();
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

  [path.join(NOTIF_DIR, 'application', 'NotificationApplication.ts')]: `import { NotificationAggregate } from '../domain/NotificationAggregate';
import { NotificationRepository } from '../repository/NotificationRepository';
import { NotificationProfile } from '../domain/NotificationProfile';
import { InboxItem } from '../domain/InboxItem';
import { Lifecycle } from '../domain/Lifecycle';
import { Version } from '../domain/Version';
import { NotificationId, InboxId, SellerReference } from '../domain/ValueObjects';
import { NotificationCategory } from '../domain/NotificationCategory';
import { NotificationCreated, NotificationRead, NotificationArchived } from '../domain/NotificationEvents';

export class NotificationApplication {
  constructor(private readonly repository: NotificationRepository) {}

  async createNotification(sellerId: string, title: string, body: string, category: NotificationCategory, priority: number): Promise<NotificationAggregate> {
    const profile = new NotificationProfile(new SellerReference(sellerId), new InboxId('inbox-' + sellerId));
    const item = new InboxItem(new NotificationId('notif-' + Date.now()), title, body, category, priority);
    
    const aggregate = new NotificationAggregate(profile, item, new Lifecycle(), new Version());
    await this.repository.save(aggregate);
    // emit NotificationCreated
    return aggregate;
  }

  async markAsRead(notificationId: string): Promise<void> {
    const aggregate = await this.repository.findById(notificationId);
    if (!aggregate) throw new Error('Not found');
    aggregate.markAsRead();
    await this.repository.save(aggregate);
    // emit NotificationRead
  }

  async archiveNotification(notificationId: string): Promise<void> {
    const aggregate = await this.repository.findById(notificationId);
    if (!aggregate) throw new Error('Not found');
    aggregate.archive();
    await this.repository.save(aggregate);
    // emit NotificationArchived
  }

  async restoreNotification(notificationId: string): Promise<void> {
    const aggregate = await this.repository.findById(notificationId);
    if (!aggregate) throw new Error('Not found');
    aggregate.restore();
    await this.repository.save(aggregate);
  }
}
`,

  [path.join(NOTIF_DIR, 'repository', 'NotificationRepository.ts')]: `import { NotificationAggregate } from '../domain/NotificationAggregate';

export interface NotificationRepository {
  findById(id: string): Promise<NotificationAggregate | null>;
  findByInboxId(inboxId: string): Promise<NotificationAggregate[]>;
  save(aggregate: NotificationAggregate): Promise<void>;
}
`,

  [path.join(NOTIF_DIR, 'infrastructure', 'database', 'migrations', '001_create_notifications.ts')]: `exports.up = async function(knex) {
  await knex.schema.createTable('seller_notifications', table => {
    table.string('id').primary();
    table.string('seller_reference').notNullable();
    table.string('inbox_id').notNullable();
    table.string('title').notNullable();
    table.text('body').notNullable();
    table.string('category').notNullable();
    table.integer('priority').notNullable();
    table.boolean('is_read').notNullable().defaultTo(false);
    table.jsonb('future_attributes').defaultTo('{}');
    table.string('status').notNullable();
    table.integer('version').notNullable().defaultTo(1);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at'); // Soft delete
  });
  // Create index for fast inbox query P95 <30ms
  await knex.raw('CREATE INDEX idx_notifications_inbox ON seller_notifications(inbox_id)');
};

exports.down = async function(knex) {
  await knex.schema.dropTable('seller_notifications');
};
`,

  [path.join(ACT_DIR, 'domain', 'ValueObjects.ts')]: `export class ActivityId { constructor(public readonly value: string) {} }
export class TimelineId { constructor(public readonly value: string) {} }
export class SellerReference { constructor(public readonly value: string) {} }
`,

  [path.join(ACT_DIR, 'domain', 'ActivityErrors.ts')]: `export class TimelineCorrupted extends Error { constructor(message: string) { super(message); this.name = "TimelineCorrupted"; } }`,

  [path.join(ACT_DIR, 'domain', 'ActivityEvents.ts')]: `export interface DomainEvent { type: string; timestamp: Date; }
export class ActivityCreated implements DomainEvent { type = 'ActivityCreated'; constructor(public readonly activityId: string, public timestamp: Date = new Date()) {} }
export class TimelineUpdated implements DomainEvent { type = 'TimelineUpdated'; constructor(public readonly timelineId: string, public timestamp: Date = new Date()) {} }
`,

  [path.join(ACT_DIR, 'domain', 'ActivityEvent.ts')]: `import { ActivityId } from './ValueObjects';

export class ActivityEvent {
  constructor(
    public readonly id: ActivityId,
    public readonly action: string,
    public readonly resource: string,
    public readonly metadata: Record<string, any> = {},
    public readonly timestamp: Date = new Date()
  ) {}
}
`,

  [path.join(ACT_DIR, 'domain', 'ActivityTimeline.ts')]: `import { TimelineId } from './ValueObjects';
import { ActivityEvent } from './ActivityEvent';

export class ActivityTimeline {
  constructor(
    public readonly id: TimelineId,
    public events: ActivityEvent[] = []
  ) {}

  addEvent(event: ActivityEvent) {
    this.events.push(event);
    this.events.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }
}
`,

  [path.join(ACT_DIR, 'domain', 'ActivityPolicy.ts')]: `import { TimelineCorrupted } from './ActivityErrors';
import { ActivityTimeline } from './ActivityTimeline';

export class ActivityPolicy {
  static validateTimelineOrder(timeline: ActivityTimeline) {
    for (let i = 0; i < timeline.events.length - 1; i++) {
      if (timeline.events[i].timestamp.getTime() < timeline.events[i + 1].timestamp.getTime()) {
        throw new TimelineCorrupted('Timeline is out of order.');
      }
    }
  }
}
`,

  [path.join(ACT_DIR, 'domain', 'ActivityAggregate.ts')]: `import { SellerReference } from './ValueObjects';
import { ActivityTimeline } from './ActivityTimeline';
import { ActivityEvent } from './ActivityEvent';
import { ActivityPolicy } from './ActivityPolicy';

export class ActivityAggregate {
  constructor(
    public readonly sellerReference: SellerReference,
    public timeline: ActivityTimeline
  ) {
    ActivityPolicy.validateTimelineOrder(this.timeline);
  }

  logActivity(event: ActivityEvent) {
    this.timeline.addEvent(event);
    ActivityPolicy.validateTimelineOrder(this.timeline);
  }
}
`,

  [path.join(ACT_DIR, 'application', 'ActivityApplication.ts')]: `import { ActivityAggregate } from '../domain/ActivityAggregate';
import { ActivityRepository } from '../repository/ActivityRepository';
import { ActivityTimeline } from '../domain/ActivityTimeline';
import { ActivityEvent } from '../domain/ActivityEvent';
import { SellerReference, TimelineId, ActivityId } from '../domain/ValueObjects';

export class ActivityApplication {
  constructor(private readonly repository: ActivityRepository) {}

  async createActivity(sellerId: string, action: string, resource: string, metadata: any): Promise<void> {
    let aggregate = await this.repository.findBySellerId(sellerId);
    if (!aggregate) {
      aggregate = new ActivityAggregate(new SellerReference(sellerId), new ActivityTimeline(new TimelineId('tl-' + sellerId)));
    }
    
    const event = new ActivityEvent(new ActivityId('act-' + Date.now()), action, resource, metadata);
    aggregate.logActivity(event);
    
    await this.repository.save(aggregate);
    // emit ActivityCreated
    // emit TimelineUpdated
  }

  async getTimeline(sellerId: string): Promise<ActivityAggregate | null> {
    return await this.repository.findBySellerId(sellerId);
  }
}
`,

  [path.join(ACT_DIR, 'repository', 'ActivityRepository.ts')]: `import { ActivityAggregate } from '../domain/ActivityAggregate';

export interface ActivityRepository {
  findBySellerId(sellerId: string): Promise<ActivityAggregate | null>;
  save(aggregate: ActivityAggregate): Promise<void>;
}
`,

  [path.join(ACT_DIR, 'infrastructure', 'database', 'migrations', '001_create_activity.ts')]: `exports.up = async function(knex) {
  await knex.schema.createTable('seller_activities', table => {
    table.string('id').primary();
    table.string('seller_reference').notNullable();
    table.string('action').notNullable();
    table.string('resource').notNullable();
    table.jsonb('metadata').notNullable().defaultTo('{}');
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
  // Create index for fast timeline query P95 <40ms
  await knex.raw('CREATE INDEX idx_activity_timeline ON seller_activities(seller_reference, created_at DESC)');
};

exports.down = async function(knex) {
  await knex.schema.dropTable('seller_activities');
};
`,

  [path.join(TEST_DIR, 'NotificationAggregate.test.ts')]: `import { NotificationAggregate } from '../../seller-notifications/domain/NotificationAggregate';
import { NotificationProfile } from '../../seller-notifications/domain/NotificationProfile';
import { InboxItem } from '../../seller-notifications/domain/InboxItem';
import { Lifecycle } from '../../seller-notifications/domain/Lifecycle';
import { Version } from '../../seller-notifications/domain/Version';
import { NotificationId, InboxId, SellerReference } from '../../seller-notifications/domain/ValueObjects';
import { NotificationCategory } from '../../seller-notifications/domain/NotificationCategory';
import { InvalidPriority } from '../../seller-notifications/domain/NotificationErrors';

describe('NotificationAggregate', () => {
  it('should validate priority', () => {
    const profile = new NotificationProfile(new SellerReference('s1'), new InboxId('i1'));
    const item = new InboxItem(new NotificationId('n1'), 'Title', 'Body', NotificationCategory.SYSTEM, 6); // Invalid > 5
    
    expect(() => {
      new NotificationAggregate(profile, item, new Lifecycle(), new Version());
    }).toThrow(InvalidPriority);
  });
  
  it('should mark as read', () => {
    const profile = new NotificationProfile(new SellerReference('s1'), new InboxId('i1'));
    const item = new InboxItem(new NotificationId('n1'), 'Title', 'Body', NotificationCategory.SYSTEM, 3);
    const aggregate = new NotificationAggregate(profile, item, new Lifecycle(), new Version());
    
    expect(aggregate.item.isRead).toBe(false);
    aggregate.markAsRead();
    expect(aggregate.item.isRead).toBe(true);
    expect(aggregate.version.version.value).toBe(2);
  });
});
`,

  [path.join(TEST_DIR, 'ActivityAggregate.test.ts')]: `import { ActivityAggregate } from '../../seller-activity/domain/ActivityAggregate';
import { ActivityTimeline } from '../../seller-activity/domain/ActivityTimeline';
import { ActivityEvent } from '../../seller-activity/domain/ActivityEvent';
import { SellerReference, TimelineId, ActivityId } from '../../seller-activity/domain/ValueObjects';

describe('ActivityAggregate', () => {
  it('should order timeline correctly', () => {
    const timeline = new ActivityTimeline(new TimelineId('t1'));
    const aggregate = new ActivityAggregate(new SellerReference('s1'), timeline);
    
    const event1 = new ActivityEvent(new ActivityId('a1'), 'CREATE', 'Product', {}, new Date('2026-07-01'));
    const event2 = new ActivityEvent(new ActivityId('a2'), 'UPDATE', 'Profile', {}, new Date('2026-07-02'));
    
    aggregate.logActivity(event1);
    aggregate.logActivity(event2);
    
    // Most recent should be first
    expect(aggregate.timeline.events[0].id.value).toBe('a2');
    expect(aggregate.timeline.events[1].id.value).toBe('a1');
  });
});
`,

  [path.join(DOCS_DIR, 'NotificationDomainDiagram.md')]: `# Notification Domain Diagram
\`\`\`mermaid
classDiagram
  class NotificationAggregate {
    +NotificationProfile profile
    +InboxItem item
    +Lifecycle lifecycle
    +Version version
    +markAsRead()
    +archive()
  }
\`\`\`
`,

  [path.join(DOCS_DIR, 'ActivityStreamDiagram.md')]: `# Activity Stream Diagram
\`\`\`mermaid
classDiagram
  class ActivityAggregate {
    +SellerReference sellerReference
    +ActivityTimeline timeline
    +logActivity()
  }
  
  class ActivityTimeline {
    +ActivityEvent[] events
    +addEvent()
  }
  
  ActivityAggregate --> ActivityTimeline
\`\`\`
`,

  [path.join(DOCS_DIR, 'InboxModel.md')]: `# Inbox Model
- Each Notification acts as an InboxItem within the NotificationAggregate.
- Tied directly to a SellerReference and an InboxId.
- Uses Priority (1-5) and Category for grouping/sorting.
- Supports future workflow tasks, AI recommendations, mentions, and broadcast attachments.
`,

  [path.join(DOCS_DIR, 'ADR_Update.md')]: `# ADR: Notifications & Activity Center Foundation

**Date:** 2026-07-11
**Context:** Sprint 04.5.3

## Decision
Notifications and Activities have been logically split into two separate domains (\`seller-notifications\` and \`seller-activity\`). Delivery integrations (Email, SMS) are strictly decoupled and deferred. 

## Consequences
- The activity timeline ensures chronological descending sorting implicitly via domain policy.
- Performance indexes added directly in migration scripts to fulfill P95 SLA for inbox (<30ms) and timeline (<40ms) lookups.
- Delivery logic is left to a separate integration layer in the future.
`
};

for (const [filePath, content] of Object.entries(FILES)) {
  fs.writeFileSync(filePath, content.trim() + '\\n');
}
console.log('Notifications & Activity Center Foundation scaffolded successfully.');
