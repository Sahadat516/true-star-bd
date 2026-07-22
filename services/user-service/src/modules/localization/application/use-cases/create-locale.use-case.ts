import { Injectable, Inject } from '@nestjs/common';
import { LOCALIZATION_REPOSITORY, ILocalizationRepository } from '../repositories/localization.repository.interface';
import { LocalizationMetricsService } from '../../infrastructure/observability/localization.metrics.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UserLocalizationCreatedIntegrationEvent } from '../events/localization-integration.events';

@Injectable()
export class CreateLocale {
  constructor(
    @Inject(LOCALIZATION_REPOSITORY) private readonly repo: ILocalizationRepository,
    private readonly metrics: LocalizationMetricsService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async execute(userId: string) {
    const start = Date.now();
    const loc = await this.repo.create(userId);
    
    this.eventEmitter.emit('integration.localization.created', new UserLocalizationCreatedIntegrationEvent(
      userId,
      { correlationId: 'system', timestamp: new Date().toISOString() }
    ));

    this.metrics.recordWrite(Date.now() - start);
    return loc;
  }
}
