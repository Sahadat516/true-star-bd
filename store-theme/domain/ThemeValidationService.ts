import { ThemePolicy } from './ThemePolicy';
import { ThemeProfile } from './ValueObjects';

export class ThemeValidationService {
  constructor(private policy: ThemePolicy) {}

  public validateProfile(profile: ThemeProfile): void {
    if (!profile.themeRef) throw new Error('Theme reference is required.');
    if (profile.configuration) {
      this.policy.validateConfiguration(profile.configuration);
    }
  }
}
