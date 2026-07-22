import { TimelineId } from './ValueObjects';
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
}\n