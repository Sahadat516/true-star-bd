import { ReviewId, CaseId, ReviewState, ReviewAssignment, ReviewDecision, ReviewEvidence } from './ValueObjects';
import { ReviewHistory } from './ReviewHistory';
import { InvalidAssignment, ReviewAlreadyCompleted, DuplicateDecision } from './ReviewErrors';
import { ReviewCaseCreated, ReviewerAssigned, ReviewCompleted, ReviewArchived } from './ReviewEvents';
import { DomainEvent } from '../../seller/domain/SellerEvents';

export class ReviewAggregate {
  private _domainEvents: DomainEvent[] = [];
  public history: ReviewHistory[] = [];
  public assignment: ReviewAssignment | null = null;
  public decision: ReviewDecision | null = null;
  public evidence: ReviewEvidence[] = [];
  public deletedAt: Date | null = null;

  constructor(
    public readonly id: ReviewId,
    public readonly caseId: CaseId,
    public readonly verificationId: string, 
    public state: ReviewState = ReviewState.Queued,
    public version: number = 1
  ) {}

  public get domainEvents(): ReadonlyArray<DomainEvent> { return this._domainEvents; }
  public clearEvents(): void { this._domainEvents = []; }
  private addEvent(event: DomainEvent): void { this._domainEvents.push(event); }

  public static create(id: ReviewId, caseId: CaseId, verificationId: string, actor: string, traceId: string): ReviewAggregate {
    const agg = new ReviewAggregate(id, caseId, verificationId);
    agg.recordHistory(null, ReviewState.Queued, actor, traceId);
    agg.addEvent(new ReviewCaseCreated(caseId, verificationId));
    return agg;
  }

  public assign(assignmentId: string, reviewerId: string, actor: string, traceId: string): void {
    if (this.state === ReviewState.Approved || this.state === ReviewState.Rejected) throw new ReviewAlreadyCompleted();
    
    this.assignment = new ReviewAssignment(assignmentId, reviewerId);
    const oldState = this.state;
    this.state = ReviewState.Assigned;
    this.version += 1;
    this.recordHistory(oldState, this.state, actor, traceId);
    this.addEvent(new ReviewerAssigned(this.caseId, reviewerId));
  }

  public submitDecision(decision: ReviewDecision, actor: string, traceId: string): void {
    if (this.state === ReviewState.Approved || this.state === ReviewState.Rejected) throw new DuplicateDecision();
    if (!this.assignment) throw new InvalidAssignment();

    this.decision = decision;
    const oldState = this.state;
    
    if (decision.outcome === 'Approve') this.state = ReviewState.Approved;
    else if (decision.outcome === 'Reject') this.state = ReviewState.Rejected;
    else if (decision.outcome === 'Escalate') this.state = ReviewState.Escalated;
    else if (decision.outcome === 'RequestInfo') this.state = ReviewState.WaitingForInformation;

    this.version += 1;
    this.recordHistory(oldState, this.state, actor, traceId);
    this.addEvent(new ReviewCompleted(this.caseId, decision.outcome));
  }

  private recordHistory(oldState: ReviewState | null, newState: ReviewState, actor: string, traceId: string): void {
    this.history.push(new ReviewHistory(Math.random().toString(36).substring(7), this.caseId, this.version, oldState, newState, actor, traceId));
  }
}
