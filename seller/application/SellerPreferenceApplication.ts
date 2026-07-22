import { SellerPreferenceRepository } from '../repository/SellerPreferenceRepository';
import { SellerPreferenceAggregate } from '../domain/preferences/SellerPreferenceAggregate';
import { SellerPreferenceItem } from '../domain/preferences/ValueObjects';
import { SellerPreferencesNotFound } from '../domain/preferences/PreferenceErrors';
import { SellerPreferenceValidator, SellerPreferencePolicy } from '../domain/preferences/SellerPreferenceValidator';

const generateId = () => Math.random().toString(36).substring(7);

export class CreatePreferences {
  constructor(private repo: SellerPreferenceRepository) {}
  async execute(sellerId: string): Promise<void> {
    const agg = SellerPreferenceAggregate.create(generateId(), sellerId);
    await this.repo.create(agg);
  }
}

export class UpdatePreferences {
  constructor(private repo: SellerPreferenceRepository) {}
  async execute(sellerId: string, updates: SellerPreferenceItem[], actor: string, correlationId: string, traceId: string): Promise<void> {
    const agg = await this.repo.findBySellerId(sellerId);
    if (!agg) throw new SellerPreferencesNotFound();
    
    agg.updatePreferences(updates, actor, correlationId, traceId, generateId());
    await this.repo.update(agg);
  }
}

export class GetPreferences {
  constructor(private repo: SellerPreferenceRepository) {}
  async execute(sellerId: string) {
    const agg = await this.repo.findBySellerId(sellerId);
    if (!agg) throw new SellerPreferencesNotFound();
    return agg.preferences;
  }
}

export class ResetPreferences {
  constructor(private repo: SellerPreferenceRepository) {}
  async execute(sellerId: string, actor: string, correlationId: string, traceId: string): Promise<void> {
    const agg = await this.repo.findBySellerId(sellerId);
    if (!agg) throw new SellerPreferencesNotFound();
    
    agg.resetToDefaults(actor, correlationId, traceId, generateId());
    await this.repo.update(agg);
  }
}

export class ValidatePreferences {
  private validator = new SellerPreferenceValidator(new SellerPreferencePolicy());
  async execute(updates: SellerPreferenceItem[]): Promise<boolean> {
    try {
      this.validator.validateUpdate(updates);
      return true;
    } catch {
      return false;
    }
  }
}
