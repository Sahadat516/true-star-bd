import { TimelineCorrupted } from './ActivityErrors';
import { ActivityTimeline } from './ActivityTimeline';

export class ActivityPolicy {
  static validateTimelineOrder(timeline: ActivityTimeline) {
    for (let i = 0; i < timeline.events.length - 1; i++) {
      if (timeline.events[i].timestamp.getTime() < timeline.events[i + 1].timestamp.getTime()) {
        throw new TimelineCorrupted('Timeline is out of order.');
      }
    }
  }
}\n