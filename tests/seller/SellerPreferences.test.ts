import { SellerPreferenceAggregate } from '../../seller/domain/preferences/SellerPreferenceAggregate';
import { PreferenceCategory } from '../../seller/domain/preferences/ValueObjects';
import { ReservedPreferenceKey, PreferenceValidationFailed } from '../../seller/domain/preferences/PreferenceErrors';

describe('Seller Preferences Subsystem', () => {
  it('creates profile with platform defaults', () => {
    const agg = SellerPreferenceAggregate.create('id1', 'seller1');
    expect(agg.version).toBe(1);
    expect(agg.preferences['auto_accept_orders'].value).toBe(false);
  });

  it('updates preferences, increments version, and retains full audit history', () => {
    const agg = SellerPreferenceAggregate.create('id1', 'seller1');
    
    const updates = [{ key: 'auto_accept_orders', value: true, category: PreferenceCategory.OrderProcessing }];
    agg.updatePreferences(updates, 'actor1', 'corr1', 'trace1', 'hist1');
    
    expect(agg.version).toBe(2);
    expect(agg.preferences['auto_accept_orders'].value).toBe(true);
    
    // Audit check
    expect(agg.history.length).toBe(1);
    const hist = agg.history[0];
    expect(hist.actor).toBe('actor1');
    expect(hist.previousValues['auto_accept_orders'].value).toBe(false);
    expect(hist.newValues['auto_accept_orders'].value).toBe(true);
  });

  it('rejects attempts to overwrite reserved system keys', () => {
    const agg = SellerPreferenceAggregate.create('id1', 'seller1');
    const updates = [{ key: 'platform_fee_tier', value: 'free', category: PreferenceCategory.BusinessOperation }];
    
    expect(() => agg.updatePreferences(updates, 'actor1', 'corr1', 'trace1', 'hist1'))
      .toThrow(ReservedPreferenceKey);
  });

  it('rejects duplicate keys in the update payload', () => {
    const agg = SellerPreferenceAggregate.create('id1', 'seller1');
    const updates = [
      { key: 'theme', value: 'dark', category: PreferenceCategory.StoreDisplay },
      { key: 'theme', value: 'light', category: PreferenceCategory.StoreDisplay }
    ];
    
    expect(() => agg.updatePreferences(updates, 'actor1', 'corr1', 'trace1', 'hist1'))
      .toThrow(PreferenceValidationFailed);
  });

  it('successfully resets to platform defaults and audits the reset', () => {
    const agg = SellerPreferenceAggregate.create('id1', 'seller1');
    
    // Mutate
    const updates = [{ key: 'auto_accept_orders', value: true, category: PreferenceCategory.OrderProcessing }];
    agg.updatePreferences(updates, 'actor1', 'corr1', 'trace1', 'hist1');
    expect(agg.version).toBe(2);
    
    // Reset
    agg.resetToDefaults('actor1', 'corr1', 'trace1', 'hist2');
    
    // Assert reset
    expect(agg.version).toBe(3);
    expect(agg.preferences['auto_accept_orders'].value).toBe(false); // Back to default
    expect(agg.history.length).toBe(2);
  });
});
