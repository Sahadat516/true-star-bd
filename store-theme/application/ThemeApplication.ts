import { ThemeRepository } from '../repository/ThemeRepository';
import { ThemeAggregate } from '../domain/ThemeAggregate';
import { ThemeProfile } from '../domain/ValueObjects';
import { ThemeValidationService } from '../domain/ThemeValidationService';
import { ThemeAlreadyExists } from '../domain/ThemeErrors';

const generateId = () => Math.random().toString(36).substring(7);

export class CreateTheme {
  constructor(private repo: ThemeRepository, private validationService: ThemeValidationService) {}

  async execute(storeId: string, profile: ThemeProfile): Promise<string> {
    const agg = ThemeAggregate.create(generateId(), storeId, profile, this.validationService);
    await this.repo.save(agg);
    return agg.id;
  }
}

export class ActivateTheme {
  constructor(private repo: ThemeRepository) {}

  async execute(themeId: string): Promise<void> {
    const targetTheme = await this.repo.findById(themeId);
    if (!targetTheme) throw new Error('Theme not found');

    // Rule: One active theme per store
    const currentActive = await this.repo.findActiveThemeByStoreId(targetTheme.storeId);
    if (currentActive && currentActive.id !== themeId) {
      currentActive.archive();
      await this.repo.save(currentActive);
    }

    targetTheme.activate();
    await this.repo.save(targetTheme);
  }
}

export class UpdateTheme {
  constructor(private repo: ThemeRepository, private validationService: ThemeValidationService) {}

  async execute(themeId: string, profile: ThemeProfile, reason: string): Promise<void> {
    const agg = await this.repo.findById(themeId);
    if (!agg) throw new Error('Theme not found');
    
    agg.updateProfile(profile, reason, this.validationService);
    await this.repo.save(agg);
  }
}
