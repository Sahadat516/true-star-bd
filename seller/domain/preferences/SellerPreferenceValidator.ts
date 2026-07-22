import { PreferenceCategory, SellerPreferenceItem } from './ValueObjects';
import { InvalidSellerPreference, ReservedPreferenceKey, PreferenceValidationFailed } from './PreferenceErrors';

export class SellerPreferencePolicy {
  // Hardcoded for foundational release. In production, this might be injected or loaded from config.
  private reservedKeys = new Set(['platform_fee_tier', 'override_commission', 'internal_risk_score', 'kyc_lock']);
  
  public isReserved(key: string): boolean {
    return this.reservedKeys.has(key);
  }

  public getDefaults(): Record<string, SellerPreferenceItem> {
    return {
      'auto_accept_orders': { key: 'auto_accept_orders', value: false, category: PreferenceCategory.OrderProcessing },
      'vacation_mode_active': { key: 'vacation_mode_active', value: false, category: PreferenceCategory.Vacation }
    };
  }
}

export class SellerPreferenceValidator {
  constructor(private policy: SellerPreferencePolicy) {}

  public validateUpdate(items: SellerPreferenceItem[]): void {
    const seen = new Set<string>();
    
    for (const item of items) {
      if (this.policy.isReserved(item.key)) {
        throw new ReservedPreferenceKey(item.key);
      }
      
      if (seen.has(item.key)) {
        throw new PreferenceValidationFailed(`Duplicate key in update payload: ${item.key}`);
      }
      seen.add(item.key);
      
      if (!Object.values(PreferenceCategory).includes(item.category)) {
        throw new InvalidSellerPreference(`Invalid category provided for key ${item.key}`);
      }
    }
  }
}
