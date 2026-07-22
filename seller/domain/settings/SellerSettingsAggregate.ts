import { SellerSettingItem, SellerSettingsVersion } from './ValueObjects';
import { SellerSettingsHistory } from './SellerSettingsHistory';
import { SellerSettingsPolicy, SellerSettingsValidator } from './SellerSettingsValidator';
import { SellerSettingsCreated, SellerSettingsUpdated, SellerSettingsReset, SellerSettingsVersionChanged } from './SettingsEvents';
import { DomainEvent } from '../SellerEvents';

export class SellerSettingsAggregate {
  private _domainEvents: DomainEvent[] = [];
  public settings: Record<string, SellerSettingItem> = {};
  public history: SellerSettingsHistory[] = [];
  
  private static policy = new SellerSettingsPolicy();
  private static validator = new SellerSettingsValidator(SellerSettingsAggregate.policy);

  constructor(
    public readonly id: string,
    public readonly sellerId: string,
    public version: SellerSettingsVersion = 1
  ) {}

  public get domainEvents(): ReadonlyArray<DomainEvent> { return this._domainEvents; }
  public clearEvents(): void { this._domainEvents = []; }
  private addEvent(event: DomainEvent): void { this._domainEvents.push(event); }

  public static create(id: string, sellerId: string): SellerSettingsAggregate {
    const agg = new SellerSettingsAggregate(id, sellerId);
    agg.settings = SellerSettingsAggregate.policy.getDefaults();
    agg.addEvent(new SellerSettingsCreated(sellerId));
    return agg;
  }

  public updateSettings(updates: SellerSettingItem[], actor: string, correlationId: string, traceId: string, historyId: string): void {
    SellerSettingsAggregate.validator.validateUpdate(updates);
    
    const oldValues = { ...this.settings };
    
    // Apply updates
    for (const item of updates) {
      this.settings[item.key] = item;
    }
    
    const oldVersion = this.version;
    this.version += 1;
    
    // Persist History Audit
    const historyRecord = new SellerSettingsHistory(historyId, this.sellerId, this.version, oldValues, { ...this.settings }, actor, correlationId, traceId);
    this.history.push(historyRecord);
    
    this.addEvent(new SellerSettingsUpdated(this.sellerId, this.version));
    this.addEvent(new SellerSettingsVersionChanged(this.sellerId, oldVersion, this.version));
  }

  public patchSettings(patch: SellerSettingItem[], actor: string, correlationId: string, traceId: string, historyId: string): void {
    // In our Dictionary-based model, update functions as a patch (UPSERT). 
    // This semantic method ensures our application service can explicitely define intent.
    this.updateSettings(patch, actor, correlationId, traceId, historyId);
  }

  public resetToDefaults(actor: string, correlationId: string, traceId: string, historyId: string): void {
    const oldValues = { ...this.settings };
    this.settings = SellerSettingsAggregate.policy.getDefaults();
    
    const oldVersion = this.version;
    this.version += 1;

    // Persist History Audit
    const historyRecord = new SellerSettingsHistory(historyId, this.sellerId, this.version, oldValues, { ...this.settings }, actor, correlationId, traceId);
    this.history.push(historyRecord);

    this.addEvent(new SellerSettingsReset(this.sellerId));
    this.addEvent(new SellerSettingsVersionChanged(this.sellerId, oldVersion, this.version));
  }
}
