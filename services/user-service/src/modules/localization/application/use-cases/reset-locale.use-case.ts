import { Injectable, Inject } from '@nestjs/common';
import { LOCALIZATION_REPOSITORY, ILocalizationRepository } from '../repositories/localization.repository.interface';
import { LOCALIZATION_CACHE, ILocalizationCache } from '../../infrastructure/cache/localization.cache.interface';
import { LocalizationMetricsService } from '../../infrastructure/observability/localization.metrics.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UserLocalizationResetIntegrationEvent } from '../events/localization-integration.events';

@Injectable()
export class ResetLocale {
  constructor(
    @Inject(LOCALIZATION_REPOSITORY) private readonly repo: ILocalizationRepository,
    @Inject(LOCALIZATION_CACHE) private readonly cache: ILocalizationCache,
    private readonly metrics: LocalizationMetricsService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async execute(userId: string) {
    const start = Date.now();
    const updated = await this.repo.reset(userId);
    
    await this.cache.invalidate(userId);
    
    this.eventEmitter.emit('integration.localization.reset', new UserLocalizationResetIntegrationEvent(
      userId,
      updated.version,
      { correlationId: 'system', timestamp: new Date().toISOString() }
    ));

    this.metrics.recordWrite(Date.now() - start);
    return updated;
  }
}
