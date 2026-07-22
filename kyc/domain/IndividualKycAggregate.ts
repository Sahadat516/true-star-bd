import { KycId, KycProfileData, KycVersion, KycMetadata } from './ValueObjects';
import { KycHistory } from './KycHistory';
import { KycPolicy } from './KycPolicy';
import { KycValidationService } from './KycValidationService';
import { ImmutableReferenceViolation } from './KycErrors';
import { KycProfileCreated, KycProfileUpdated, KycProfileArchived, KycProfileRestored } from './KycEvents';
import { DomainEvent } from '../../seller/domain/SellerEvents';

export class IndividualKycAggregate {
  private _domainEvents: DomainEvent[] = [];
  public history: KycHistory[] = [];
  public metadata: KycMetadata = {};
  public deletedAt: Date | null = null;
  
  private static policy = new KycPolicy();
  private static validator = new KycValidationService(IndividualKycAggregate.policy);

  constructor(
    public readonly id: KycId,
    public readonly sellerId: string,
    public readonly verificationId: string,
    public data: KycProfileData,
    public version: KycVersion = 1
  ) {}

  public get domainEvents(): ReadonlyArray<DomainEvent> { return this._domainEvents; }
  public clearEvents(): void { this._domainEvents = []; }
  private addEvent(event: DomainEvent): void { this._domainEvents.push(event); }

  public static create(id: KycId, sellerId: string, verificationId: string, data: KycProfileData, actor: string, traceId: string): IndividualKycAggregate {
    this.validator.validate(data);
    const agg = new IndividualKycAggregate(id, sellerId, verificationId, data);
    agg.recordHistory(null, data, actor, traceId);
    agg.addEvent(new KycProfileCreated(id, sellerId));
    return agg;
  }

  public updateProfile(updates: Partial<KycProfileData>, actor: string, traceId: string): void {
    IndividualKycAggregate.validator.validate(updates);
    
    // Identity Type is immutable after initialization. To change it, a new Verification workflow must be spawned.
    if (updates.primaryIdentityType && updates.primaryIdentityType !== this.data.primaryIdentityType) {
      throw new ImmutableReferenceViolation('primaryIdentityType');
    }

    const oldData = { ...this.data };
    this.data = { ...this.data, ...updates };
    
    this.version += 1;
    this.recordHistory(oldData, this.data, actor, traceId);
    this.addEvent(new KycProfileUpdated(this.id, this.version));
  }

  public archive(actor: string, traceId: string): void {
    this.deletedAt = new Date();
    this.version += 1;
    this.recordHistory(this.data, this.data, actor, traceId);
    this.addEvent(new KycProfileArchived(this.id));
  }

  public restore(actor: string, traceId: string): void {
    this.deletedAt = null;
    this.version += 1;
    this.recordHistory(this.data, this.data, actor, traceId);
    this.addEvent(new KycProfileRestored(this.id));
  }

  private recordHistory(oldData: Partial<KycProfileData> | null, newData: Partial<KycProfileData>, actor: string, traceId: string): void {
    this.history.push(new KycHistory(
      Math.random().toString(36).substring(7),
      this.id,
      this.version,
      oldData,
      newData,
      actor,
      traceId, // correlationId
      traceId,
      new Date()
    ));
  }
}
