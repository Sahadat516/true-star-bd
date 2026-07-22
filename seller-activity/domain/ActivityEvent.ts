import { ActivityId } from './ValueObjects';

export class ActivityEvent {
  constructor(
    public readonly id: ActivityId,
    public readonly action: string,
    public readonly resource: string,
    public readonly metadata: Record<string, any> = {},
    public readonly timestamp: Date = new Date()
  ) {}
}\n