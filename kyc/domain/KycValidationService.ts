import { KycPolicy } from './KycPolicy';
import { KycProfileData, KycIdentityType } from './ValueObjects';
import { InvalidNationality, InvalidIdentityType } from './KycErrors';

export class KycValidationService {
  constructor(private policy: KycPolicy) {}

  public validate(data: Partial<KycProfileData>): void {
    if (data.nationality && !this.policy.isSupportedCountry(data.nationality)) {
      throw new InvalidNationality(data.nationality);
    }
    if (data.countryOfResidence && !this.policy.isSupportedCountry(data.countryOfResidence)) {
      throw new InvalidNationality(data.countryOfResidence);
    }
    if (data.primaryIdentityType && !this.policy.isSupportedIdentity(data.primaryIdentityType)) {
      throw new InvalidIdentityType(data.primaryIdentityType);
    }
  }
}
