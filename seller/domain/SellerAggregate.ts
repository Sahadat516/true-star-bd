import { SellerId, SellerSlug, SellerDisplayName, SellerStatusCode, SellerTypeCode, SellerMetadata, SellerOperationalStatus, SellerVisibility, SellerFlag } from './ValueObjects';
import { DomainEvent, SellerCreated, SellerActivated, SellerSuspended, SellerRestricted, SellerClosed, SellerArchived, SellerRestored, SellerLifecycleChanged, SellerStatusChanged, SellerVisibilityChanged, SellerFlagApplied, SellerAvailabilityChanged } from './SellerEvents';
import { SellerTransitionHistory } from './SellerTransitionHistory';
import { SellerLifecycleEngine, SellerTransitionPolicy, SellerLifecycleValidator } from './SellerLifecycleEngine';
import { SellerStatusHistory, SellerStatusPolicy, SellerVisibilityPolicy, SellerFlagRegistry, SellerAvailabilityService } from './SellerStatus';

export class SellerAggregate {
  private _domainEvents: DomainEvent[] = [];
  public transitionHistory: SellerTransitionHistory[] = [];
  public statusHistory: SellerStatusHistory[] = [];
  
  public operationalStatus: SellerOperationalStatus = SellerOperationalStatus.Offline;
  public visibility: SellerVisibility = SellerVisibility.Hidden;
  public flags: SellerFlagRegistry = new SellerFlagRegistry();

  private static lifecycleEngine = new SellerLifecycleEngine(new SellerLifecycleValidator(new SellerTransitionPolicy()));
  private static statusPolicy = new SellerStatusPolicy();
  private static visibilityPolicy = new SellerVisibilityPolicy();
  private static availabilitySvc = new SellerAvailabilityService();

  constructor(
    public readonly id: SellerId,
    public readonly userId: string,
    public slug: SellerSlug,
    public displayName: SellerDisplayName,
    public type: SellerTypeCode,
    public status: SellerStatusCode = SellerStatusCode.Draft,
    public metadata: SellerMetadata = {},
    public version: number = 1
  ) {}

  public get domainEvents(): ReadonlyArray<DomainEvent> { return this._domainEvents; }
  public clearEvents(): void { this._domainEvents = []; }
  private addEvent(event: DomainEvent): void { this._domainEvents.push(event); }

  public static create(id: SellerId, userId: string, slug: SellerSlug, displayName: SellerDisplayName, type: SellerTypeCode): SellerAggregate {
    const seller = new SellerAggregate(id, userId, slug, displayName, type);
    seller.addEvent(new SellerCreated(id, userId));
    return seller;
  }

  // === Lifecycle Management ===
  public transitionState(targetState: SellerStatusCode, actor: string, reason: string, correlationId: string, historyId: string): void {
    SellerAggregate.lifecycleEngine.calculateTransition(this.status, targetState);
    
    const history = new SellerTransitionHistory(historyId, this.id, this.status, targetState, actor, reason, correlationId);
    this.transitionHistory.push(history);
    this.addEvent(new SellerLifecycleChanged(this.id, this.status, targetState));
    
    this.status = targetState;
    this.version += 1;

    switch (targetState) {
      case SellerStatusCode.Active: this.addEvent(new SellerActivated(this.id)); break;
      case SellerStatusCode.Suspended: this.addEvent(new SellerSuspended(this.id, reason)); break;
      case SellerStatusCode.Restricted: this.addEvent(new SellerRestricted(this.id, reason)); break;
      case SellerStatusCode.Closed: this.addEvent(new SellerClosed(this.id)); break;
      case SellerStatusCode.Archived: this.addEvent(new SellerArchived(this.id)); break;
    }
  }

  public restore(actor: string, reason: string, correlationId: string, historyId: string): void {
    this.transitionState(SellerStatusCode.Closed, actor, reason, correlationId, historyId);
    this.addEvent(new SellerRestored(this.id));
  }

  // === Status Management ===
  public updateOperationalStatus(newStatus: SellerOperationalStatus, actor: string, reason: string, correlationId: string, historyId: string): void {
    if (this.operationalStatus === newStatus) return;
    SellerAggregate.statusPolicy.validateUpdate(this.status, newStatus);

    const history = new SellerStatusHistory(historyId, this.id, 'STATUS', this.operationalStatus, newStatus, actor, reason, correlationId);
    this.statusHistory.push(history);
    
    this.addEvent(new SellerStatusChanged(this.id, this.operationalStatus, newStatus));
    this.operationalStatus = newStatus;

    this.checkAvailabilityChange();
  }

  public updateVisibility(newVisibility: SellerVisibility, actor: string, reason: string, correlationId: string, historyId: string): void {
    if (this.visibility === newVisibility) return;
    SellerAggregate.visibilityPolicy.validateVisibility(this.status, newVisibility, this.flags.getAll());

    const history = new SellerStatusHistory(historyId, this.id, 'VISIBILITY', this.visibility, newVisibility, actor, reason, correlationId);
    this.statusHistory.push(history);
    
    this.addEvent(new SellerVisibilityChanged(this.id, this.visibility, newVisibility));
    this.visibility = newVisibility;

    this.checkAvailabilityChange();
  }

  public applyFlag(flag: SellerFlag, actor: string, reason: string, correlationId: string, historyId: string): void {
    if (this.flags.hasFlag(flag)) return;
    this.flags.addFlag(flag);
    
    const history = new SellerStatusHistory(historyId, this.id, 'FLAG', 'NONE', flag, actor, reason, correlationId);
    this.statusHistory.push(history);
    this.addEvent(new SellerFlagApplied(this.id, flag));
  }

  private checkAvailabilityChange(): void {
    const isAvailable = SellerAggregate.availabilitySvc.resolveAvailability(this.operationalStatus, this.visibility, this.status);
    this.addEvent(new SellerAvailabilityChanged(this.id, isAvailable));
  }
}
