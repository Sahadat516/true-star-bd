import { NotificationPolicy } from './NotificationPolicy';
import { InboxItem } from './InboxItem';

export class NotificationValidationService {
  static validate(item: InboxItem) {
    NotificationPolicy.validatePriority(item.priority);
  }
}\n