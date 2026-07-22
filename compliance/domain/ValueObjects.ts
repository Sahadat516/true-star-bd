export type ComplianceId = string;
export type RuleId = string;
export type DecisionReference = string;

export enum ComplianceState {
  Pending = 'Pending',
  Evaluating = 'Evaluating',
  Passed = 'Passed',
  Failed = 'Failed',
  ConditionalApproval = 'ConditionalApproval',
  Archived = 'Archived'
}

export class ComplianceRule {
  constructor(
    public readonly ruleId: RuleId,
    public readonly ruleCode: string,
    public readonly description: string,
    public readonly isCritical: boolean = true
  ) {}
}

export class ComplianceEvaluation {
  constructor(
    public readonly ruleId: RuleId,
    public readonly isPassed: boolean,
    public readonly detail: string,
    public readonly evaluatedAt: Date = new Date()
  ) {}
}

export class ComplianceDecision {
  constructor(
    public readonly outcome: ComplianceState,
    public readonly reason: string,
    public readonly riskScore: number = 0
  ) {}
}
