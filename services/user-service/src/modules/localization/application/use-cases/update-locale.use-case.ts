import { Injectable, Inject } from '@nestjs/common';
import { LOCALIZATION_REPOSITORY, ILocalizationRepository, UpdateLocalizationPayload } from '../repositories/localization.repository.interface';
import { LocalizationPolicyEngine } from '../policy/localization-policy.engine';
import { LOCALIZATION_CACHE, ILocalizationCache } from '../../infrastructure/cache/localization.cache.interface';
import { LocalizationMetricsService } from '../../infrastructure/observability/localization.metrics.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UserLocalizationUpdatedIntegrationEvent } from '../events/localization-integration.events';

@Injectable()
export class UpdateLocale {
  constructor(
    @Inject(LOCALIZATION_REPOSITORY) private readonly repo: ILocalizationRepository,
    private readonly policyEngine: LocalizationPolicyEngine,
    @Inject(LOCALIZATION_CACHE) private readonly cache: ILocalizationCache,
    private readonly metrics: LocalizationMetricsService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async execute(userId: string, payload: UpdateLocalizationPayload, version: number) {
    const start = Date.now();

    try {
      this.policyEngine.validateUpdate(payload);
    } catch (e: any) {
      this.metrics.recordPolicyFailure(e.message);
      throw e;
    }

    const updated = await this.repo.update(userId, payload, version);
    
    // Invalidate Cache
    await this.cache.invalidate(userId);

    // Publish Event
    this.eventEmitter.emit('integration.localization.updated', new UserLocalizationUpdatedIntegrationEvent(
      userId,
      updated.version,
      payload,
      { correlationId: 'system', timestamp: new Date().toISOString() } // Correlation ID normally comes from context
    ));

    this.metrics.recordWrite(Date.now() - start);
    return updated;
  }
}
