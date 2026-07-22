import { SellerReference } from './ValueObjects';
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
}\n