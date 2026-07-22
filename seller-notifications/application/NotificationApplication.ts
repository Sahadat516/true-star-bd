import { NotificationAggregate } from '../domain/NotificationAggregate';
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
}\n