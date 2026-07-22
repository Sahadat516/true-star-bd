import { ComplianceId, ComplianceState, ComplianceRule, ComplianceEvaluation, ComplianceDecision } from './ValueObjects';
import { ComplianceHistory } from './ComplianceHistory';
import { CompliancePolicy } from './CompliancePolicy';
import { ComplianceRuleViolation } from './ComplianceErrors';
import { ComplianceEvaluated, CompliancePassed, ComplianceFailed } from './ComplianceEvents';
import { DomainEvent } from '../../seller/domain/SellerEvents';

export class ComplianceAggregate {
  private _domainEvents: DomainEvent[] = [];
  public history: ComplianceHistory[] = [];
  public rules: ComplianceRule[] = [];
  public evaluations: ComplianceEvaluation[] = [];
  public decision: ComplianceDecision | null = null;
  public deletedAt: Date | null = null;

  private static policy = new CompliancePolicy();

  constructor(
    public readonly id: ComplianceId,
    public readonly referenceId: string, 
    public state: ComplianceState = ComplianceState.Pending,
    public version: number = 1
  ) {}

  public get domainEvents(): ReadonlyArray<DomainEvent> { return this._domainEvents; }
  public clearEvents(): void { this._domainEvents = []; }
  private addEvent(event: DomainEvent): void { this._domainEvents.push(event); }

  public evaluate(evals: ComplianceEvaluation[], actor: string, traceId: string): void {
    this.evaluations.push(...evals);
    const oldState = this.state;
    this.state = ComplianceState.Evaluating;
    
    try {
      const allPassed = ComplianceAggregate.policy.evaluateRules(this.rules, this.evaluations);
      this.state = allPassed ? ComplianceState.Passed : ComplianceState.ConditionalApproval;
      this.decision = new ComplianceDecision(this.state, 'Evaluated');
      this.addEvent(new CompliancePassed(this.id));
    } catch (err) {
      if (err instanceof ComplianceRuleViolation) {
        this.state = ComplianceState.Failed;
        this.decision = new ComplianceDecision(this.state, err.message);
        this.addEvent(new ComplianceFailed(this.id, err.message));
      } else {
        throw err;
      }
    }

    this.version += 1;
    this.recordHistory(oldState, this.state, actor, traceId);
    evals.forEach(e => this.addEvent(new ComplianceEvaluated(this.id, e.ruleId)));
  }

  private recordHistory(oldState: ComplianceState | null, newState: ComplianceState, actor: string, traceId: string): void {
    this.history.push(new ComplianceHistory(Math.random().toString(36).substring(7), this.id, this.version, oldState, newState, actor, traceId));
  }
}
