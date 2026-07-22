import { VerificationId, VerificationStatus, VerificationLevel, VerificationType, VerificationMetadata, VerificationVersion } from './ValueObjects';
import { VerificationHistory } from './VerificationHistory';
import { VerificationPolicy } from './VerificationPolicy';
import { DecisionOutcome, VerificationDecision } from './VerificationDecision';
import { VerificationCreated, VerificationSubmitted, VerificationApproved, VerificationRejected, VerificationArchived } from './VerificationEvents';
import { DomainEvent } from '../../seller/domain/SellerEvents';

export class VerificationAggregate {
  private _domainEvents: DomainEvent[] = [];
  public history: VerificationHistory[] = [];
  public metadata: VerificationMetadata = {};
  public decision: VerificationDecision | null = null;
  public deletedAt: Date | null = null;

  private static policy = new VerificationPolicy();

  constructor(
    public readonly id: VerificationId,
    public readonly sellerId: string,
    public type: VerificationType,
    public level: VerificationLevel,
    public status: VerificationStatus = VerificationStatus.Draft,
    public version: VerificationVersion = 1
  ) {}

  public get domainEvents(): ReadonlyArray<DomainEvent> { return this._domainEvents; }
  public clearEvents(): void { this._domainEvents = []; }
  private addEvent(event: DomainEvent): void { this._domainEvents.push(event); }

  public static create(id: VerificationId, sellerId: string, type: VerificationType, level: VerificationLevel, actor: string, traceId: string): VerificationAggregate {
    const agg = new VerificationAggregate(id, sellerId, type, level);
    agg.recordHistory(null, agg.status, actor, traceId, 'Initial Creation');
    agg.addEvent(new VerificationCreated(id, sellerId));
    return agg;
  }

  public submit(actor: string, traceId: string): void {
    if (!VerificationAggregate.policy.canSubmit(this.status)) {
      throw new Error(`Cannot submit from status ${this.status}`);
    }
    const oldStatus = this.status;
    this.status = VerificationStatus.Submitted;
    this.incrementVersion();
    this.recordHistory(oldStatus, this.status, actor, traceId, 'Submitted for review');
    this.addEvent(new VerificationSubmitted(this.id, this.sellerId));
  }

  public applyDecision(decision: VerificationDecision, traceId: string): void {
    if (!VerificationAggregate.policy.canReview(this.status)) {
      throw new Error(`Cannot review from status ${this.status}`);
    }
    const oldStatus = this.status;
    
    if (decision.outcome === DecisionOutcome.Approve) {
      this.status = VerificationStatus.Approved;
      this.addEvent(new VerificationApproved(this.id, this.sellerId));
    } else if (decision.outcome === DecisionOutcome.Reject) {
      this.status = VerificationStatus.Rejected;
      this.addEvent(new VerificationRejected(this.id, this.sellerId, decision.reason));
    } else {
      this.status = VerificationStatus.PendingSubmission;
    }

    this.decision = decision;
    this.incrementVersion();
    this.recordHistory(oldStatus, this.status, decision.decidedBy, traceId, decision.reason);
  }

  public archive(actor: string, traceId: string): void {
    if (!VerificationAggregate.policy.canArchive(this.status)) {
      throw new Error(`Cannot archive from status ${this.status}`);
    }
    const oldStatus = this.status;
    this.status = VerificationStatus.Archived;
    this.deletedAt = new Date();
    this.incrementVersion();
    this.recordHistory(oldStatus, this.status, actor, traceId, 'Archived');
    this.addEvent(new VerificationArchived(this.id, this.sellerId));
  }

  private incrementVersion(): void {
    this.version += 1;
  }

  private recordHistory(oldStatus: VerificationStatus | null, newStatus: VerificationStatus, actor: string, traceId: string, reason?: string): void {
    this.history.push(new VerificationHistory(
      Math.random().toString(36).substring(7),
      this.id,
      this.version,
      oldStatus,
      newStatus,
      actor,
      traceId,
      traceId,
      new Date(),
      reason
    ));
  }
}
