import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { LOCALIZATION_REPOSITORY, ILocalizationRepository } from '../repositories/localization.repository.interface';
import { LOCALIZATION_CACHE, ILocalizationCache } from '../../infrastructure/cache/localization.cache.interface';
import { LocalizationMetricsService } from '../../infrastructure/observability/localization.metrics.service';

@Injectable()
export class GetLocale {
  constructor(
    @Inject(LOCALIZATION_REPOSITORY) private readonly repo: ILocalizationRepository,
    @Inject(LOCALIZATION_CACHE) private readonly cache: ILocalizationCache,
    private readonly metrics: LocalizationMetricsService
  ) {}

  async execute(userId: string) {
    const start = Date.now();
    
    // Try Cache
    const cached = await this.cache.get(userId);
    if (cached) {
      this.metrics.recordRead(Date.now() - start, true);
      return cached;
    }

    // Fetch DB
    const loc = await this.repo.findByUser(userId);
    if (!loc) throw new NotFoundException('Localization not found');

    // Set Cache
    await this.cache.set(userId, loc);
    
    this.metrics.recordRead(Date.now() - start, false);
    return loc;
  }
}
