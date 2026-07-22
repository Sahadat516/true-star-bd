import { ThemeId, ThemeProfile, ThemeState, ThemeVersion } from './ValueObjects';
import { ThemeValidationService } from './ThemeValidationService';
import { ThemeLifecycle } from './ThemeLifecycle';
import { ThemeCreated, ThemeUpdated, ThemeActivated, ThemeArchived, ThemeVersionChanged } from './ThemeEvents';
import { DomainEvent } from '../../seller/domain/SellerEvents';

export class ThemeAggregate {
  private _domainEvents: DomainEvent[] = [];
  public versions: ThemeVersion[] = [];
  public deletedAt: Date | null = null;
  
  private static lifecycle = new ThemeLifecycle();

  constructor(
    public readonly id: ThemeId,
    public readonly storeId: string,
    public profile: ThemeProfile,
    public state: ThemeState = ThemeState.Draft,
    public currentVersion: number = 1
  ) {}

  public get domainEvents(): ReadonlyArray<DomainEvent> { return this._domainEvents; }
  public clearEvents(): void { this._domainEvents = []; }
  private addEvent(event: DomainEvent): void { this._domainEvents.push(event); }

  public static create(
    id: ThemeId,
    storeId: string,
    profile: ThemeProfile,
    validationService: ThemeValidationService
  ): ThemeAggregate {
    validationService.validateProfile(profile);
    const agg = new ThemeAggregate(id, storeId, profile);
    agg.addVersion('Initial Creation');
    agg.addEvent(new ThemeCreated(id, storeId));
    return agg;
  }

  public updateProfile(profile: ThemeProfile, reason: string, validationService: ThemeValidationService): void {
    validationService.validateProfile(profile);
    this.profile = profile;
    this.currentVersion += 1;
    this.addVersion(reason);
    this.addEvent(new ThemeUpdated(this.id));
    this.addEvent(new ThemeVersionChanged(this.id, this.currentVersion));
  }

  public activate(): void {
    if (!ThemeAggregate.lifecycle.canTransition(this.state, ThemeState.Active)) {
      throw new Error('Invalid transition to Active state');
    }
    this.state = ThemeState.Active;
    this.currentVersion += 1;
    this.addVersion('Theme Activated');
    this.addEvent(new ThemeActivated(this.id, this.storeId));
  }

  public archive(): void {
    if (this.state === ThemeState.Archived) return;
    this.state = ThemeState.Archived;
    this.deletedAt = new Date();
    this.currentVersion += 1;
    this.addVersion('Theme Archived');
    this.addEvent(new ThemeArchived(this.id));
  }

  private addVersion(reason: string): void {
    this.versions.push(new ThemeVersion(this.currentVersion, new Date(), reason));
  }
}
