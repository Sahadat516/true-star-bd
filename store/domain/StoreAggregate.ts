import { StoreId, StoreSlug, StoreState, StoreProfile, StoreVisibility, StoreMetadata, StoreVersion } from './ValueObjects';
import { StoreLifecycle } from './StoreLifecycle';
import { StoreValidationService } from './StoreValidationService';
import { StoreCreated, StoreActivated, StoreArchived, StoreRestored, StoreVisibilityChanged } from './StoreEvents';
import { DomainEvent } from '../../seller/domain/SellerEvents';

export class StoreAggregate {
  private _domainEvents: DomainEvent[] = [];
  public versions: StoreVersion[] = [];
  public deletedAt: Date | null = null;
  
  private static lifecycle = new StoreLifecycle();

  constructor(
    public readonly id: StoreId,
    public readonly sellerId: string,
    public slug: StoreSlug,
    public profile: StoreProfile,
    public visibility: StoreVisibility,
    public metadata: StoreMetadata,
    public state: StoreState = StoreState.Draft,
    public currentVersion: number = 1
  ) {}

  public get domainEvents(): ReadonlyArray<DomainEvent> { return this._domainEvents; }
  public clearEvents(): void { this._domainEvents = []; }
  private addEvent(event: DomainEvent): void { this._domainEvents.push(event); }

  public static create(
    id: StoreId, 
    sellerId: string, 
    slug: StoreSlug, 
    profile: StoreProfile, 
    validationService: StoreValidationService
  ): StoreAggregate {
    validationService.validate(profile, slug);
    const store = new StoreAggregate(
      id, sellerId, slug, profile, 
      new StoreVisibility(), new StoreMetadata()
    );
    store.addVersion('Initial Creation');
    store.addEvent(new StoreCreated(id, sellerId));
    return store;
  }

  public updateProfile(profile: StoreProfile, validationService: StoreValidationService): void {
    validationService.validate(profile, this.slug);
    this.profile = profile;
    this.currentVersion += 1;
    this.addVersion('Profile Updated');
  }

  public activate(): void {
    StoreAggregate.lifecycle.validateTransition(this.state, StoreState.Active);
    this.state = StoreState.Active;
    this.visibility.isPublic = true;
    this.currentVersion += 1;
    this.addVersion('Store Activated');
    this.addEvent(new StoreActivated(this.id));
    this.addEvent(new StoreVisibilityChanged(this.id, true));
  }

  public archive(): void {
    StoreAggregate.lifecycle.validateTransition(this.state, StoreState.Archived);
    this.state = StoreState.Archived;
    this.deletedAt = new Date();
    this.currentVersion += 1;
    this.addVersion('Store Archived');
    this.addEvent(new StoreArchived(this.id));
  }

  public restore(): void {
    StoreAggregate.lifecycle.validateTransition(this.state, StoreState.Draft);
    this.state = StoreState.Draft;
    this.deletedAt = null;
    this.currentVersion += 1;
    this.addVersion('Store Restored');
    this.addEvent(new StoreRestored(this.id));
  }

  private addVersion(reason: string): void {
    this.versions.push(new StoreVersion(this.currentVersion, new Date(), reason));
  }
}
