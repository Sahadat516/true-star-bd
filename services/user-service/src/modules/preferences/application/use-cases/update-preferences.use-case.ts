import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { PREFERENCES_REPOSITORY, IPreferencesRepository } from '../repositories/preferences.repository.interface';
import { UpdatePreferencesDto } from '../../presentation/dto/preferences.dto';
import { DuplicatePreferenceException, InvalidPreferenceValueException } from '../errors/preferences.errors';
import { PreferencePolicyEngine } from '../validation/preference.policy-engine';
import { PREFERENCE_CACHE, IPreferenceCache } from '../../infrastructure/cache/preference.cache.interface';
import { PreferenceMetricsService } from '../../infrastructure/observability/preference.metrics.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UserPreferencesUpdatedIntegrationEvent } from '../events/preference-integration.events';

@Injectable()
export class UpdatePreferences {
  constructor(
    @Inject(PREFERENCES_REPOSITORY) private readonly repo: IPreferencesRepository,
    private readonly policyEngine: PreferencePolicyEngine,
    @Inject(PREFERENCE_CACHE) private readonly cache: IPreferenceCache,
    private readonly metrics: PreferenceMetricsService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async execute(userId: string, dto: UpdatePreferencesDto, correlationId: string) {
    const start = Date.now();
    const keys = new Set();
    
    try {
      for (const update of dto.updates) {
        const composite = `${update.category}:${update.key}`;
        if (keys.has(composite)) throw new DuplicatePreferenceException();
        keys.add(composite);
        
        if (JSON.stringify(update.value).length > 10240) throw new InvalidPreferenceValueException();
        
        this.policyEngine.validateUpdate(userId, update.category, update.key, update.value);
      }
    } catch(err: any) {
      this.metrics.recordValidationFailure(err.message);
      throw err;
    }

    const updated = await this.repo.update(userId, dto.updates, dto.currentVersion);
    
    // Invalidate Cache
    await this.cache.invalidate(userId);
    
    // Publish Integration Event
    this.eventEmitter.emit('integration.preferences.updated', new UserPreferencesUpdatedIntegrationEvent(
      userId,
      updated.version,
      dto.updates,
      { correlationId, timestamp: new Date().toISOString() }
    ));

    this.metrics.recordWrite(Date.now() - start);
    return updated;
  }
}
