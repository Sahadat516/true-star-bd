import { SeoPolicy } from './SeoPolicy';
import { SeoProfile } from './ValueObjects';

export class SeoValidationService {
  constructor(private policy: SeoPolicy) {}

  public validateProfile(profile: SeoProfile): void {
    this.policy.validateMetadata(profile.metadata);
    this.policy.validateCanonical(profile.canonicalUrl);
  }
}
