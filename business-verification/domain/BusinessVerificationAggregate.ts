import { BusinessId, BusinessVersion } from './ValueObjects';
import { BusinessProfile } from './BusinessEntities';
import { BusinessHistory } from './BusinessHistory';
import { BusinessValidationService, BusinessVerificationPolicy } from './BusinessPolicies';
import { BusinessProfileCreated, BusinessProfileUpdated, BusinessProfileArchived, BusinessProfileRestored } from './BusinessEvents';
import { ImmutableRegistrationViolation } from './BusinessErrors';
import { DomainEvent } from '../../seller/domain/SellerEvents';

export class BusinessVerificationAggregate {
  private _domainEvents: DomainEvent[] = [];
  public history: BusinessHistory[] = [];
  public deletedAt: Date | null = null;

  private static policy = new BusinessVerificationPolicy();
  private static validator = new BusinessValidationService(BusinessVerificationAggregate.policy);

  constructor(
    public readonly id: BusinessId,
    public readonly sellerId: string,
    public profile: BusinessProfile,
    public version: BusinessVersion = 1
  ) {}

  public get domainEvents(): ReadonlyArray<DomainEvent> { return this._domainEvents; }
  public clearEvents(): void { this._domainEvents = []; }
  private addEvent(event: DomainEvent): void { this._domainEvents.push(event); }

  public static create(id: BusinessId, sellerId: string, profile: BusinessProfile, actor: string, traceId: string): BusinessVerificationAggregate {
    this.validator.validate(profile);
    const agg = new BusinessVerificationAggregate(id, sellerId, profile);
    agg.recordHistory(null, profile, actor, traceId);
    agg.addEvent(new BusinessProfileCreated(id, sellerId));
    return agg;
  }

  public updateProfile(newProfile: BusinessProfile, actor: string, traceId: string): void {
    BusinessVerificationAggregate.validator.validate(newProfile);

    // Business Registration Country/Number are strictly immutable after initial creation.
    if (newProfile.entity.registration.countryOfRegistration !== this.profile.entity.registration.countryOfRegistration) {
      throw new ImmutableRegistrationViolation();
    }

    const oldProfile = this.profile;
    this.profile = newProfile;
    
    this.version += 1;
    this.recordHistory(oldProfile, this.profile, actor, traceId);
    this.addEvent(new BusinessProfileUpdated(this.id, this.version));
  }

  public archive(actor: string, traceId: string): void {
    this.deletedAt = new Date();
    this.version += 1;
    this.recordHistory(this.profile, this.profile, actor, traceId);
    this.addEvent(new BusinessProfileArchived(this.id));
  }

  public restore(actor: string, traceId: string): void {
    this.deletedAt = null;
    this.version += 1;
    this.recordHistory(this.profile, this.profile, actor, traceId);
    this.addEvent(new BusinessProfileRestored(this.id));
  }

  private recordHistory(oldProfile: BusinessProfile | null, newProfile: BusinessProfile, actor: string, traceId: string): void {
    this.history.push(new BusinessHistory(
      Math.random().toString(36).substring(7),
      this.id,
      this.version,
      oldProfile,
      newProfile,
      actor,
      traceId,
      new Date()
    ));
  }
}
