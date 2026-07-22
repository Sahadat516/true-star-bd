export enum DecisionOutcome {
  Approve = 'Approve',
  Reject = 'Reject',
  RequireMoreInfo = 'RequireMoreInfo'
}

export interface VerificationDecision {
  outcome: DecisionOutcome;
  reason: string;
  decidedBy: string;
  decidedAt: Date;
}
