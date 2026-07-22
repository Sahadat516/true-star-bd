import { BrandPolicy } from './BrandPolicy';
import { StoreBrandProfile } from './ValueObjects';

export class BrandValidationService {
  constructor(private policy: BrandPolicy) {}

  public validateProfile(profile: StoreBrandProfile): void {
    if (profile.palette) this.policy.validatePalette(profile.palette);
    if (profile.typography) this.policy.validateTypography(profile.typography);
    for (const asset of profile.assets) {
      this.policy.validateAssetReference(asset);
    }
  }
}
