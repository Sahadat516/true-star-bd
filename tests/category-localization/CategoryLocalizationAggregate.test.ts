import { CategoryLocalizationAggregate } from '../../catalog/category-localization/domain/CategoryLocalizationAggregate';
import { LocalizedCategory } from '../../catalog/category-localization/domain/LocalizedCategory';
import { LocaleProfile } from '../../catalog/category-localization/domain/LocaleProfile';
import { TranslationEntry } from '../../catalog/category-localization/domain/TranslationEntry';
import { FallbackPolicy } from '../../catalog/category-localization/domain/FallbackPolicy';
import { LocalizationLifecycle } from '../../catalog/category-localization/domain/LocalizationLifecycle';
import { LocalizationVersion } from '../../catalog/category-localization/domain/LocalizationVersion';
import { LocalizationId, LocaleCode, LanguageCode, RegionCode, TranslationId, TranslationStatus } from '../../catalog/category-localization/domain/ValueObjects';
import { DuplicateLocale, DuplicateLocalizedSlug, InvalidFallbackChain } from '../../catalog/category-localization/domain/LocalizationErrors';

describe('CategoryLocalizationAggregate', () => {
  it('should detect duplicate locales', () => {
    const loc1 = new LocalizedCategory(
      new LocaleProfile(new LocaleCode('en-US'), new LanguageCode('en'), new RegionCode('US')),
      new TranslationEntry(new TranslationId('t1'), 'Name', 'slug1')
    );
    const loc2 = new LocalizedCategory(
      new LocaleProfile(new LocaleCode('en-US'), new LanguageCode('en'), new RegionCode('US')), // duplicate
      new TranslationEntry(new TranslationId('t2'), 'Name', 'slug2')
    );

    expect(() => {
      new CategoryLocalizationAggregate(
        new LocalizationId('1'), 'cat1', [loc1, loc2], new FallbackPolicy('en-US'), new LocalizationLifecycle(), new LocalizationVersion()
      );
    }).toThrow(DuplicateLocale);
  });

  it('should detect circular fallbacks', () => {
    const policy = new FallbackPolicy('en-US', {
      'fr-FR': 'fr-CA',
      'fr-CA': 'fr-FR'
    });
    
    expect(() => {
      FallbackPolicy.validate(policy);
    }).toThrow(InvalidFallbackChain);
  });
  
  it('should detect duplicate localized slugs', () => {
    const loc1 = new LocalizedCategory(
      new LocaleProfile(new LocaleCode('en-US'), new LanguageCode('en'), new RegionCode('US')),
      new TranslationEntry(new TranslationId('t1'), 'Name', 'duplicate-slug')
    );
    const loc2 = new LocalizedCategory(
      new LocaleProfile(new LocaleCode('fr-FR'), new LanguageCode('fr'), new RegionCode('FR')),
      new TranslationEntry(new TranslationId('t2'), 'Nom', 'duplicate-slug')
    );

    expect(() => {
      new CategoryLocalizationAggregate(
        new LocalizationId('1'), 'cat1', [loc1, loc2], new FallbackPolicy('en-US'), new LocalizationLifecycle(), new LocalizationVersion()
      );
    }).toThrow(DuplicateLocalizedSlug);
  });
});\n