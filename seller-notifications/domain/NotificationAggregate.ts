import { NotificationProfile } from './NotificationProfile';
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
}\n