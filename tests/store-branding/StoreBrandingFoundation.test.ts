import { StoreBrandAggregate } from '../../store-branding/domain/StoreBrandAggregate';
import { StoreBrandProfile, BrandPalette, BrandTypography, BrandMetadata, BrandState } from '../../store-branding/domain/ValueObjects';
import { BrandValidationService } from '../../store-branding/domain/BrandValidationService';
import { BrandPolicy } from '../../store-branding/domain/BrandPolicy';
import { BrandValidationFailed } from '../../store-branding/domain/BrandErrors';

describe('Store Branding Foundation Domain Tests', () => {
  const validationService = new BrandValidationService(new BrandPolicy());

  it('creates a valid branding profile and generates initial version tracker', () => {
    const palette = new BrandPalette('#000000', '#FFFFFF', '#FF0000');
    const typography = new BrandTypography('Inter', 'Roboto');
    const profile = new StoreBrandProfile('ref:logo1', 'ref:banner1', palette, typography);
    
    const agg = StoreBrandAggregate.create('brand1', 'store1', profile, new BrandMetadata(), validationService);
    expect(agg.state).toBe(BrandState.Active);
    expect(agg.versions.length).toBe(1);
    expect(agg.currentVersion).toBe(1);
  });

  it('rejects invalid palette hex codes protecting the UI renderer', () => {
    const palette = new BrandPalette('black', '#FFFFFF', '#FF0000');
    const profile = new StoreBrandProfile(null, null, palette, null);
    
    expect(() => {
      StoreBrandAggregate.create('brand1', 'store1', profile, new BrandMetadata(), validationService);
    }).toThrow(BrandValidationFailed);
  });

  it('updates profile and properly increments the version log', () => {
    const profile = new StoreBrandProfile(null, null, null, null);
    const agg = StoreBrandAggregate.create('brand1', 'store1', profile, new BrandMetadata(), validationService);
    
    const newProfile = new StoreBrandProfile('ref:newLogo', null, null, null);
    agg.updateProfile(newProfile, 'User updated logo', validationService);
    
    expect(agg.profile.logo).toBe('ref:newLogo');
    expect(agg.currentVersion).toBe(2);
    expect(agg.versions.length).toBe(2);
  });
});
