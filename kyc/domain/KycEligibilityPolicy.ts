import { KycProfile } from './KycProfile';

export class KycEligibilityPolicy {
  public isEligibleForReview(profile: KycProfile): boolean {
    // Basic rules for eligibility before workflow can proceed
    if (profile.identities.length === 0) return false;
    if (profile.documents.length === 0) return false;
    
    // Fail if from a sanctioned/unsupported country (delegated to policy usually, but strict check here)
    const hasInvalidNationality = profile.nationalities.some(n => n.code === 'XX'); // Mock sanctioned code
    if (hasInvalidNationality) return false;

    return true;
  }
}
