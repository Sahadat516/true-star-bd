import { Injectable } from '@nestjs/common';
import { PreferenceRule } from './preference.policy';

@Injectable()
export class PreferenceRuleRegistry {
  private rules: Map<string, PreferenceRule> = new Map();

  constructor() {
    this.registerDefaultRules();
  }

  private registerDefaultRules() {
    this.register({ category: 'system', key: 'theme', type: 'enum', enumValues: ['light', 'dark', 'system'], required: true });
    this.register({ category: 'system', key: 'language', type: 'string', maxLength: 10, required: true });
    this.register({ category: 'notifications', key: 'email', type: 'boolean' });
    this.register({ category: 'notifications', key: 'push', type: 'boolean' });
    
    // Example immutable internal flag
    this.register({ category: 'internal', key: 'migrationStatus', type: 'string', immutable: true, readOnly: true });

    // Localization
    this.register({ category: 'localization', key: 'language', type: 'string', maxLength: 10 });
    this.register({ category: 'localization', key: 'currency', type: 'string', maxLength: 3 });
    this.register({ category: 'localization', key: 'region', type: 'string', maxLength: 10 });
    this.register({ category: 'localization', key: 'direction', type: 'enum', enumValues: ['rtl', 'ltr', 'auto'] });
    this.register({ category: 'localization', key: 'dateFormat', type: 'string', maxLength: 20 });
    this.register({ category: 'localization', key: 'timeFormat', type: 'enum', enumValues: ['12h', '24h'] });
    this.register({ category: 'localization', key: 'numberFormat', type: 'string', maxLength: 20 });
    
    // Feature Availability (User-level overrides)
    this.register({ category: 'features', key: 'betaAccess', type: 'boolean' });
    this.register({ category: 'features', key: 'marketplaceEnabled', type: 'boolean', readOnly: true });
    this.register({ category: 'features', key: 'sellerEnabled', type: 'boolean', readOnly: true });

  }

  register(rule: PreferenceRule) {
    const compositeKey = `${rule.category}:${rule.key}`;
    this.rules.set(compositeKey, rule);
  }

  getRule(category: string, key: string): PreferenceRule | undefined {
    return this.rules.get(`${category}:${key}`);
  }
}
