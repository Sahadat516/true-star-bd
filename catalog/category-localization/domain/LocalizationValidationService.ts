import { CategoryLocalizationAggregate } from './CategoryLocalizationAggregate';
import { DuplicateLocale, DuplicateLocalizedSlug } from './LocalizationErrors';

export class LocalizationValidationService {
  static validateLocales(aggregate: CategoryLocalizationAggregate) {
    const localeSet = new Set<string>();
    const slugSet = new Set<string>();

    for (const loc of aggregate.localizations) {
      if (localeSet.has(loc.locale.code.value)) {
        throw new DuplicateLocale(`Locale ${loc.locale.code.value} is duplicated.`);
      }
      localeSet.add(loc.locale.code.value);

      if (slugSet.has(loc.translation.slug)) {
        throw new DuplicateLocalizedSlug(`Slug ${loc.translation.slug} is duplicated in this localization profile.`);
      }
      slugSet.add(loc.translation.slug);
    }
  }
}\n