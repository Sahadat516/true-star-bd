import { DecisionReference, ModerationId } from './ValueObjects';

export class ModerationDecision {
  constructor(
    public readonly id: DecisionReference,
    public readonly moderationId: ModerationId,
    public readonly moderatorId: string,
    public readonly action: 'APPROVE' | 'REJECT' | 'ESCALATE',
    public readonly notes: string,
    public readonly timestamp: Date = new Date()
  ) {}
}\n