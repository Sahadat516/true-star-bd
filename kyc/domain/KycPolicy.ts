import { KycIdentityType, NationalityCode } from './ValueObjects';

export class KycPolicy {
  // Hardcoded for foundational release
  private supportedCountries = new Set(['US', 'GB', 'CA', 'AU', 'IN', 'BD']);

  public isSupportedCountry(code: NationalityCode): boolean {
    return this.supportedCountries.has(code);
  }

  public isSupportedIdentity(type: string): boolean {
    return Object.values(KycIdentityType).includes(type as KycIdentityType);
  }
}
