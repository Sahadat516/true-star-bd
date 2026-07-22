import { StorePolicy } from './StorePolicy';
import { StoreProfile, StoreSlug } from './ValueObjects';

export class StoreValidationService {
  constructor(private policy: StorePolicy) {}

  public validate(profile: StoreProfile, slug: StoreSlug): void {
    this.policy.validateProfile(profile);
    this.policy.validateSlug(slug);
  }
}
