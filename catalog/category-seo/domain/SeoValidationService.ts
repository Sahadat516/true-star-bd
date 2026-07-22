import { SeoProfile } from './SeoProfile';
import { InvalidSeoMetadata } from './SeoErrors';
import { CanonicalPolicy } from './CanonicalPolicy';
import { StructuredDataProfile } from './StructuredDataProfile';

export class SeoValidationService {
  static validate(profile: SeoProfile) {
    if (profile.metadata.title.value.length > 70) {
      throw new InvalidSeoMetadata('SEO Title exceeds 70 characters.');
    }
    if (profile.metadata.description.value.length > 160) {
      throw new InvalidSeoMetadata('SEO Description exceeds 160 characters.');
    }

    CanonicalPolicy.validate(profile.canonical);

    for (const sd of profile.structuredData) {
      StructuredDataProfile.validate(sd);
    }
  }
}\n