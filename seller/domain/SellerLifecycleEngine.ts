import { SellerStatusCode } from './ValueObjects';
import { InvalidSellerTransition, SellerAlreadyActive, SellerAlreadyArchived, TransitionPolicyViolation } from './SellerErrors';

export class SellerStateMachine {
  private static readonly transitions: Record<SellerStatusCode, SellerStatusCode[]> = {
    [SellerStatusCode.Draft]: [SellerStatusCode.PendingVerification, SellerStatusCode.Closed, SellerStatusCode.Deleted],
    [SellerStatusCode.PendingVerification]: [SellerStatusCode.PendingApproval, SellerStatusCode.Closed],
    [SellerStatusCode.PendingApproval]: [SellerStatusCode.Active, SellerStatusCode.Closed],
    [SellerStatusCode.Active]: [SellerStatusCode.Restricted, SellerStatusCode.Suspended, SellerStatusCode.UnderInvestigation, SellerStatusCode.Closed],
    [SellerStatusCode.Restricted]: [SellerStatusCode.Active, SellerStatusCode.Suspended, SellerStatusCode.Closed],
    [SellerStatusCode.Suspended]: [SellerStatusCode.Active, SellerStatusCode.Restricted, SellerStatusCode.UnderInvestigation, SellerStatusCode.Closed],
    [SellerStatusCode.UnderInvestigation]: [SellerStatusCode.Active, SellerStatusCode.Suspended, SellerStatusCode.Closed],
    [SellerStatusCode.Closed]: [SellerStatusCode.Archived, SellerStatusCode.Active],
    [SellerStatusCode.Archived]: [SellerStatusCode.Closed], // Restore moves back to closed for manual review
    [SellerStatusCode.Deleted]: []
  };

  public static getValidTransitions(currentState: SellerStatusCode): SellerStatusCode[] {
    return this.transitions[currentState] || [];
  }
}

export class SellerTransitionPolicy {
  public validate(from: SellerStatusCode, to: SellerStatusCode): void {
    if (from === to) {
      if (to === SellerStatusCode.Active) throw new SellerAlreadyActive();
      if (to === SellerStatusCode.Archived) throw new SellerAlreadyArchived();
      throw new TransitionPolicyViolation(`Cannot transition to the same state: ${to}`);
    }
    const valid = SellerStateMachine.getValidTransitions(from);
    if (!valid.includes(to)) {
      throw new InvalidSellerTransition(from, to);
    }
  }
}

export class SellerLifecycleValidator {
  constructor(private policy: SellerTransitionPolicy) {}
  public validateTransition(from: SellerStatusCode, to: SellerStatusCode): void {
    this.policy.validate(from, to);
  }
}

export class SellerStateResolver {
  public resolveTargetState(action: string): SellerStatusCode {
    switch (action) {
      case 'ACTIVATE': return SellerStatusCode.Active;
      case 'SUSPEND': return SellerStatusCode.Suspended;
      case 'RESTRICT': return SellerStatusCode.Restricted;
      case 'ARCHIVE': return SellerStatusCode.Archived;
      case 'CLOSE': return SellerStatusCode.Closed;
      case 'DELETE': return SellerStatusCode.Deleted;
      default: throw new Error(`Unknown action mapping for ${action}`);
    }
  }
}

export class SellerLifecycleEngine {
  constructor(private validator: SellerLifecycleValidator) {}
  
  public calculateTransition(currentState: SellerStatusCode, targetState: SellerStatusCode): void {
    this.validator.validateTransition(currentState, targetState);
  }
}
