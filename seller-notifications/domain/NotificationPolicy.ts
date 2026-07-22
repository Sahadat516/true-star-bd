import { InvalidPriority, DuplicateNotification } from './NotificationErrors';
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
}\n