import { SeoProfile } from './SeoProfile';
import { SeoLifecycle } from './SeoLifecycle';
import { SeoVersion } from './SeoVersion';
import { SeoValidationService } from './SeoValidationService';
import { CanonicalPolicy } from './CanonicalPolicy';

export class CategorySeoAggregate {
  constructor(
    public profile: SeoProfile,
    public lifecycle: SeoLifecycle,
    public version: SeoVersion
  ) {
    SeoValidationService.validate(this.profile);
  }

  updateProfile(newProfile: SeoProfile) {
    SeoValidationService.validate(newProfile);
    this.profile = newProfile;
    this.version.increment();
  }

  updateCanonical(newCanonical: CanonicalPolicy) {
    CanonicalPolicy.validate(newCanonical);
    this.profile.canonical = newCanonical;
    this.version.increment();
  }

  archive() {
    this.lifecycle.archive();
    this.version.increment();
  }

  restore() {
    this.lifecycle.restore();
    this.version.increment();
  }
}\n