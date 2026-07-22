import { BusinessType } from './ValueObjects';
import { BusinessProfile } from './BusinessEntities';
import { InvalidBusinessType, RepresentativeValidationFailed, InvalidRegistrationReference } from './BusinessErrors';

export class BusinessVerificationPolicy {
  public isSupportedType(type: string): boolean {
    return Object.values(BusinessType).includes(type as BusinessType);
  }
}

export class BusinessEligibilityPolicy {
  public isEligibleForVerification(profile: BusinessProfile): boolean {
    if (!profile.entity || !profile.representative) return false;
    return true; // Expandable for multinational checks in future
  }
}

export class BusinessValidationService {
  constructor(private policy: BusinessVerificationPolicy) {}

  public validate(profile: BusinessProfile): void {
    if (!this.policy.isSupportedType(profile.entity.businessType)) {
      throw new InvalidBusinessType(profile.entity.businessType);
    }
    if (!profile.representative.representativeId || !profile.representative.relationship) {
      throw new RepresentativeValidationFailed();
    }
    if (!profile.entity.registration.countryOfRegistration) {
      throw new InvalidRegistrationReference();
    }
  }
}
