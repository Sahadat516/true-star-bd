import { SettingsCategory, SellerSettingItem } from './ValueObjects';
import { InvalidSellerSettings, ReservedSettingViolation, SettingsValidationFailed } from './SettingsErrors';

export class SellerSettingsPolicy {
  // Hardcoded for foundational release
  private reservedKeys = new Set(['compliance_tax_id', 'compliance_legal_name', 'kyc_verified_timestamp']);
  
  public isReserved(key: string): boolean {
    return this.reservedKeys.has(key);
  }

  public getDefaults(): Record<string, SellerSettingItem> {
    return {
      'timezone': { key: 'timezone', value: 'UTC', category: SettingsCategory.LocalizationReference },
      'currency': { key: 'currency', value: 'USD', category: SettingsCategory.LocalizationReference }
    };
  }
}

export class SellerSettingsValidator {
  constructor(private policy: SellerSettingsPolicy) {}

  public validateUpdate(items: SellerSettingItem[]): void {
    const seen = new Set<string>();
    
    for (const item of items) {
      if (this.policy.isReserved(item.key)) {
        throw new ReservedSettingViolation(item.key);
      }
      
      if (seen.has(item.key)) {
        throw new SettingsValidationFailed(`Duplicate key in update payload: ${item.key}`);
      }
      seen.add(item.key);
      
      if (!Object.values(SettingsCategory).includes(item.category)) {
        throw new InvalidSellerSettings(`Invalid category provided for key ${item.key}`);
      }
    }
  }
}

export class SellerSettingsResolver {
  public resolveConfig(settings: Record<string, SellerSettingItem>, key: string): any {
    return settings[key]?.value || null;
  }
}
