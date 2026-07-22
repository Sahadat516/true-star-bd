import { BrandId, StoreBrandProfile, BrandMetadata, BrandVersion, BrandState } from './ValueObjects';
import { BrandValidationService } from './BrandValidationService';
import { BrandCreated, BrandUpdated, BrandArchived, BrandRestored, BrandVersionChanged } from './BrandEvents';
import { DomainEvent } from '../../seller/domain/SellerEvents';

export class StoreBrandAggregate {
  private _domainEvents: DomainEvent[] = [];
  public versions: BrandVersion[] = [];
  public deletedAt: Date | null = null;
  public state: BrandState = BrandState.Active;

  constructor(
    public readonly id: BrandId,
    public readonly storeId: string,
    public profile: StoreBrandProfile,
    public metadata: BrandMetadata,
    public currentVersion: number = 1
  ) {}

  public get domainEvents(): ReadonlyArray<DomainEvent> { return this._domainEvents; }
  public clearEvents(): void { this._domainEvents = []; }
  private addEvent(event: DomainEvent): void { this._domainEvents.push(event); }

  public static create(
    id: BrandId,
    storeId: string,
    profile: StoreBrandProfile,
    metadata: BrandMetadata,
    validationService: BrandValidationService
  ): StoreBrandAggregate {
    validationService.validateProfile(profile);
    const agg = new StoreBrandAggregate(id, storeId, profile, metadata);
    agg.addVersion('Initial Creation');
    agg.addEvent(new BrandCreated(id, storeId));
    return agg;
  }

  public updateProfile(profile: StoreBrandProfile, reason: string, validationService: BrandValidationService): void {
    validationService.validateProfile(profile);
    this.profile = profile;
    this.currentVersion += 1;
    this.addVersion(reason);
    this.addEvent(new BrandUpdated(this.id));
    this.addEvent(new BrandVersionChanged(this.id, this.currentVersion));
  }

  public archive(): void {
    if (this.state === BrandState.Archived) return;
    this.state = BrandState.Archived;
    this.deletedAt = new Date();
    this.currentVersion += 1;
    this.addVersion('Brand Archived');
    this.addEvent(new BrandArchived(this.id));
  }

  public restore(): void {
    if (this.state === BrandState.Active) return;
    this.state = BrandState.Active;
    this.deletedAt = null;
    this.currentVersion += 1;
    this.addVersion('Brand Restored');
    this.addEvent(new BrandRestored(this.id));
  }

  private addVersion(reason: string): void {
    this.versions.push(new BrandVersion(this.currentVersion, new Date(), reason));
  }
}
