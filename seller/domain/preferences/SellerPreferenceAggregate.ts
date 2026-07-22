import { SellerPreferenceItem, SellerPreferenceVersion } from './ValueObjects';
import { SellerPreferenceHistory } from './SellerPreferenceHistory';
import { SellerPreferencePolicy, SellerPreferenceValidator } from './SellerPreferenceValidator';
import { SellerPreferencesCreated, SellerPreferencesUpdated, SellerPreferencesReset, SellerPreferenceVersionChanged } from './PreferenceEvents';
import { DomainEvent } from '../SellerEvents';

export class SellerPreferenceAggregate {
  private _domainEvents: DomainEvent[] = [];
  public preferences: Record<string, SellerPreferenceItem> = {};
  public history: SellerPreferenceHistory[] = [];
  
  private static policy = new SellerPreferencePolicy();
  private static validator = new SellerPreferenceValidator(SellerPreferenceAggregate.policy);

  constructor(
    public readonly id: string,
    public readonly sellerId: string,
    public version: SellerPreferenceVersion = 1
  ) {}

  public get domainEvents(): ReadonlyArray<DomainEvent> { return this._domainEvents; }
  public clearEvents(): void { this._domainEvents = []; }
  private addEvent(event: DomainEvent): void { this._domainEvents.push(event); }

  public static create(id: string, sellerId: string): SellerPreferenceAggregate {
    const agg = new SellerPreferenceAggregate(id, sellerId);
    agg.preferences = SellerPreferenceAggregate.policy.getDefaults();
    agg.addEvent(new SellerPreferencesCreated(sellerId));
    return agg;
  }

  public updatePreferences(updates: SellerPreferenceItem[], actor: string, correlationId: string, traceId: string, historyId: string): void {
    SellerPreferenceAggregate.validator.validateUpdate(updates);
    
    const oldValues = { ...this.preferences };
    
    // Apply updates (UPSERT)
    for (const item of updates) {
      this.preferences[item.key] = item;
    }
    
    const oldVersion = this.version;
    this.version += 1;
    
    // Persist History Audit
    const historyRecord = new SellerPreferenceHistory(historyId, this.sellerId, this.version, oldValues, { ...this.preferences }, actor, correlationId, traceId);
    this.history.push(historyRecord);
    
    this.addEvent(new SellerPreferencesUpdated(this.sellerId, this.version));
    this.addEvent(new SellerPreferenceVersionChanged(this.sellerId, oldVersion, this.version));
  }

  public resetToDefaults(actor: string, correlationId: string, traceId: string, historyId: string): void {
    const oldValues = { ...this.preferences };
    this.preferences = SellerPreferenceAggregate.policy.getDefaults();
    
    const oldVersion = this.version;
    this.version += 1;

    // Persist History Audit
    const historyRecord = new SellerPreferenceHistory(historyId, this.sellerId, this.version, oldValues, { ...this.preferences }, actor, correlationId, traceId);
    this.history.push(historyRecord);

    this.addEvent(new SellerPreferencesReset(this.sellerId));
    this.addEvent(new SellerPreferenceVersionChanged(this.sellerId, oldVersion, this.version));
  }
}
