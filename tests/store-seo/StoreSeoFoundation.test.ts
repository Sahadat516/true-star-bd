import { SeoAggregate } from '../../store-seo/domain/SeoAggregate';
import { SeoProfile, SeoMetadata, CanonicalUrl, SeoState } from '../../store-seo/domain/ValueObjects';
import { SeoValidationService } from '../../store-seo/domain/SeoValidationService';
import { SeoPolicy } from '../../store-seo/domain/SeoPolicy';
import { SeoValidationFailed, ReservedMetadataViolation } from '../../store-seo/domain/SeoErrors';

describe('Store SEO Foundation Domain Tests', () => {
  const validationService = new SeoValidationService(new SeoPolicy());

  it('creates a valid SEO profile and tracks versions', () => {
    const profile = new SeoProfile(
      new SeoMetadata('My Store', 'A great store'),
      new CanonicalUrl('https://projecttitan.com/stores/my-store')
    );
    
    const agg = SeoAggregate.create('seo1', 'store1', profile, validationService);
    expect(agg.state).toBe(SeoState.Active);
    expect(agg.versions.length).toBe(1);
    expect(agg.currentVersion).toBe(1);
  });

  it('rejects overly long meta titles that break search engines', () => {
    const longTitle = 'a'.repeat(65);
    const profile = new SeoProfile(
      new SeoMetadata(longTitle, 'Description'),
      new CanonicalUrl('https://projecttitan.com/stores/my-store')
    );
    
    expect(() => {
      SeoAggregate.create('seo1', 'store1', profile, validationService);
    }).toThrow(SeoValidationFailed);
  });

  it('rejects reserved words in metadata preventing phishing', () => {
    const profile = new SeoProfile(
      new SeoMetadata('Welcome to ProjectTitan-System', 'Desc'),
      new CanonicalUrl('https://projecttitan.com/stores/my-store')
    );
    
    expect(() => {
      SeoAggregate.create('seo1', 'store1', profile, validationService);
    }).toThrow(ReservedMetadataViolation);
  });

  it('enforces strict HTTPS canonicals', () => {
    const profile = new SeoProfile(
      new SeoMetadata('My Store', 'Desc'),
      new CanonicalUrl('http://projecttitan.com/stores/my-store')
    );
    
    expect(() => {
      SeoAggregate.create('seo1', 'store1', profile, validationService);
    }).toThrow(SeoValidationFailed);
  });
});
