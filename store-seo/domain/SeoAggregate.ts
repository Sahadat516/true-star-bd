import { SeoId, SeoProfile, SeoState, SeoVersion } from './ValueObjects';
import { SeoValidationService } from './SeoValidationService';
import { SeoProfileCreated, SeoProfileUpdated, SeoProfileArchived, SeoProfileRestored, SeoVersionChanged } from './SeoEvents';
import { DomainEvent } from '../../seller/domain/SellerEvents';

export class SeoAggregate {
  private _domainEvents: DomainEvent[] = [];
  public versions: SeoVersion[] = [];
  public deletedAt: Date | null = null;
  public state: SeoState = SeoState.Active;

  constructor(
    public readonly id: SeoId,
    public readonly storeId: string,
    public profile: SeoProfile,
    public currentVersion: number = 1
  ) {}

  public get domainEvents(): ReadonlyArray<DomainEvent> { return this._domainEvents; }
  public clearEvents(): void { this._domainEvents = []; }
  private addEvent(event: DomainEvent): void { this._domainEvents.push(event); }

  public static create(
    id: SeoId,
    storeId: string,
    profile: SeoProfile,
    validationService: SeoValidationService
  ): SeoAggregate {
    validationService.validateProfile(profile);
    const agg = new SeoAggregate(id, storeId, profile);
    agg.addVersion('Initial Creation');
    agg.addEvent(new SeoProfileCreated(id, storeId));
    return agg;
  }

  public updateProfile(profile: SeoProfile, reason: string, validationService: SeoValidationService): void {
    validationService.validateProfile(profile);
    this.profile = profile;
    this.currentVersion += 1;
    this.addVersion(reason);
    this.addEvent(new SeoProfileUpdated(this.id));
    this.addEvent(new SeoVersionChanged(this.id, this.currentVersion));
  }

  public archive(): void {
    if (this.state === SeoState.Archived) return;
    this.state = SeoState.Archived;
    this.deletedAt = new Date();
    this.currentVersion += 1;
    this.addVersion('SEO Profile Archived');
    this.addEvent(new SeoProfileArchived(this.id));
  }

  public restore(): void {
    if (this.state === SeoState.Active) return;
    this.state = SeoState.Active;
    this.deletedAt = null;
    this.currentVersion += 1;
    this.addVersion('SEO Profile Restored');
    this.addEvent(new SeoProfileRestored(this.id));
  }

  private addVersion(reason: string): void {
    this.versions.push(new SeoVersion(this.currentVersion, new Date(), reason));
  }
}
