import { SellerSettingsRepository } from '../repository/SellerSettingsRepository';
import { SellerSettingsAggregate } from '../domain/settings/SellerSettingsAggregate';
import { SellerSettingItem } from '../domain/settings/ValueObjects';
import { SellerSettingsNotFound } from '../domain/settings/SettingsErrors';
import { SellerSettingsValidator, SellerSettingsPolicy } from '../domain/settings/SellerSettingsValidator';

const generateId = () => Math.random().toString(36).substring(7);

export class CreateSettings {
  constructor(private repo: SellerSettingsRepository) {}
  async execute(sellerId: string): Promise<void> {
    const agg = SellerSettingsAggregate.create(generateId(), sellerId);
    await this.repo.create(agg);
  }
}

export class UpdateSettings {
  constructor(private repo: SellerSettingsRepository) {}
  async execute(sellerId: string, updates: SellerSettingItem[], actor: string, correlationId: string, traceId: string): Promise<void> {
    const agg = await this.repo.findBySellerId(sellerId);
    if (!agg) throw new SellerSettingsNotFound();
    
    agg.updateSettings(updates, actor, correlationId, traceId, generateId());
    await this.repo.update(agg);
  }
}

export class PatchSettings {
  constructor(private repo: SellerSettingsRepository) {}
  async execute(sellerId: string, patch: SellerSettingItem[], actor: string, correlationId: string, traceId: string): Promise<void> {
    const agg = await this.repo.findBySellerId(sellerId);
    if (!agg) throw new SellerSettingsNotFound();
    
    agg.patchSettings(patch, actor, correlationId, traceId, generateId());
    await this.repo.update(agg);
  }
}

export class GetSettings {
  constructor(private repo: SellerSettingsRepository) {}
  async execute(sellerId: string) {
    const agg = await this.repo.findBySellerId(sellerId);
    if (!agg) throw new SellerSettingsNotFound();
    return agg.settings;
  }
}

export class ResetSettings {
  constructor(private repo: SellerSettingsRepository) {}
  async execute(sellerId: string, actor: string, correlationId: string, traceId: string): Promise<void> {
    const agg = await this.repo.findBySellerId(sellerId);
    if (!agg) throw new SellerSettingsNotFound();
    
    agg.resetToDefaults(actor, correlationId, traceId, generateId());
    await this.repo.update(agg);
  }
}

export class ValidateSettings {
  private validator = new SellerSettingsValidator(new SellerSettingsPolicy());
  async execute(updates: SellerSettingItem[]): Promise<boolean> {
    try {
      this.validator.validateUpdate(updates);
      return true;
    } catch {
      return false;
    }
  }
}
