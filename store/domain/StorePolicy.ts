import { StoreProfile, StoreSlug } from './ValueObjects';
import { StoreValidationFailed } from './StoreErrors';

export class StorePolicy {
  public validateProfile(profile: StoreProfile): void {
    if (!profile.name || profile.name.length < 3) throw new StoreValidationFailed('Store name must be at least 3 characters.');
    if (profile.name.length > 100) throw new StoreValidationFailed('Store name must be less than 100 characters.');
  }

  public validateSlug(slug: StoreSlug): void {
    const slugRegex = /^[a-z0-9-]+$/;
    if (!slugRegex.test(slug)) throw new StoreValidationFailed('Slug can only contain lowercase letters, numbers, and hyphens.');
    if (slug.length < 3 || slug.length > 60) throw new StoreValidationFailed('Slug must be between 3 and 60 characters.');
  }
}
