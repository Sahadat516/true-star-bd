import { NotificationAggregate } from '../../seller-notifications/domain/NotificationAggregate';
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
});\n