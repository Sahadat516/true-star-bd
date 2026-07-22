import { SellerSettingsAggregate } from '../../seller/domain/settings/SellerSettingsAggregate';
import { SettingsCategory } from '../../seller/domain/settings/ValueObjects';
import { ReservedSettingViolation, SettingsValidationFailed } from '../../seller/domain/settings/SettingsErrors';

describe('Seller Settings Subsystem', () => {
  it('creates profile with platform defaults', () => {
    const agg = SellerSettingsAggregate.create('id1', 'seller1');
    expect(agg.version).toBe(1);
    expect(agg.settings['timezone'].value).toBe('UTC');
  });

  it('updates settings, patches settings, increments version, and retains full audit history', () => {
    const agg = SellerSettingsAggregate.create('id1', 'seller1');
    
    const updates = [{ key: 'support_email', value: 'help@store.com', category: SettingsCategory.ContactConfiguration }];
    agg.updateSettings(updates, 'actor1', 'corr1', 'trace1', 'hist1');
    
    expect(agg.version).toBe(2);
    expect(agg.settings['support_email'].value).toBe('help@store.com');
    expect(agg.history.length).toBe(1);
    
    // Test Patch Semantic Action
    const patch = [{ key: 'support_phone', value: '555-1234', category: SettingsCategory.ContactConfiguration }];
    agg.patchSettings(patch, 'actor1', 'corr2', 'trace2', 'hist2');
    
    expect(agg.version).toBe(3);
    expect(agg.settings['support_phone'].value).toBe('555-1234');
    
    // Ensure previous field remains intact during a patch (UPSERT)
    expect(agg.settings['support_email'].value).toBe('help@store.com');
    expect(agg.history.length).toBe(2);
  });

  it('rejects attempts to overwrite immutable reserved system keys', () => {
    const agg = SellerSettingsAggregate.create('id1', 'seller1');
    const updates = [{ key: 'compliance_tax_id', value: '99-9999999', category: SettingsCategory.ComplianceReferences }];
    
    expect(() => agg.updateSettings(updates, 'actor1', 'corr1', 'trace1', 'hist1'))
      .toThrow(ReservedSettingViolation);
  });

  it('rejects duplicate keys in the update payload', () => {
    const agg = SellerSettingsAggregate.create('id1', 'seller1');
    const updates = [
      { key: 'api_webhook', value: 'url1', category: SettingsCategory.WebhookSettings },
      { key: 'api_webhook', value: 'url2', category: SettingsCategory.WebhookSettings }
    ];
    
    expect(() => agg.updateSettings(updates, 'actor1', 'corr1', 'trace1', 'hist1'))
      .toThrow(SettingsValidationFailed);
  });

  it('successfully resets to platform defaults and audits the reset', () => {
    const agg = SellerSettingsAggregate.create('id1', 'seller1');
    
    const updates = [{ key: 'support_email', value: 'test', category: SettingsCategory.ContactConfiguration }];
    agg.updateSettings(updates, 'actor1', 'corr1', 'trace1', 'hist1');
    expect(agg.version).toBe(2);
    
    agg.resetToDefaults('actor1', 'corr1', 'trace1', 'hist2');
    
    expect(agg.version).toBe(3);
    expect(agg.settings['support_email']).toBeUndefined(); // Dropped during default reset
  });
});
