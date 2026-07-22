import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { PREFERENCES_REPOSITORY, IPreferencesRepository } from '../repositories/preferences.repository.interface';
import { PREFERENCE_CACHE, IPreferenceCache } from '../../infrastructure/cache/preference.cache.interface';
import { PreferenceMetricsService } from '../../infrastructure/observability/preference.metrics.service';

@Injectable()
export class GetPreferences {
  constructor(
    @Inject(PREFERENCES_REPOSITORY) private readonly repo: IPreferencesRepository,
    @Inject(PREFERENCE_CACHE) private readonly cache: IPreferenceCache,
    private readonly metrics: PreferenceMetricsService
  ) {}

  async execute(userId: string) {
    const start = Date.now();
    
    // 1. Try Cache
    const cached = await this.cache.get(userId);
    if (cached) {
      this.metrics.recordRead(Date.now() - start, true);
      return cached;
    }

    // 2. Fetch DB
    const preferences = await this.repo.findByUserId(userId);
    if (!preferences) throw new NotFoundException('Preferences not found');

    // 3. Set Cache
    await this.cache.set(userId, preferences);
    
    this.metrics.recordRead(Date.now() - start, false);
    return preferences;
  }
}
