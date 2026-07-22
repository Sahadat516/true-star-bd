import { ActivityAggregate } from '../../seller-activity/domain/ActivityAggregate';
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
});\n