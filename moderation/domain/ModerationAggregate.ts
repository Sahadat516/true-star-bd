import { ModerationCase, ModerationState } from './ModerationCase';
import { ModerationDecision } from './ModerationDecision';
import { ModerationPolicy } from './ModerationPolicy';
import { ModerationId, DecisionReference } from './ValueObjects';

export class ModerationAggregate {
  public decisions: ModerationDecision[] = [];

  constructor(public readonly modCase: ModerationCase) {}

  startReview() {
    this.modCase.startReview();
  }

  submitDecision(moderatorId: string, action: 'APPROVE' | 'REJECT' | 'ESCALATE', notes: string) {
    ModerationPolicy.validateDecisionTransition(this.modCase.state);

    const decision = new ModerationDecision(new DecisionReference('dec-' + Date.now()), this.modCase.id, moderatorId, action, notes);
    this.decisions.push(decision);

    if (action === 'APPROVE') this.modCase.state = ModerationState.APPROVED;
    else if (action === 'REJECT') this.modCase.state = ModerationState.REJECTED;
    else if (action === 'ESCALATE') this.modCase.state = ModerationState.ESCALATED;
  }

  archive() {
    this.modCase.state = ModerationState.ARCHIVED;
  }
}\n