import { Module } from '@nestjs/common';
import { PREFERENCE_CACHE } from './infrastructure/cache/preference.cache.interface';
import { MemoryPreferenceCache } from './infrastructure/cache/memory-preference.cache';
import { PreferenceMetricsService } from './infrastructure/observability/preference.metrics.service';
import { PreferenceHealthIndicator } from './infrastructure/observability/preference.health.indicator';
import { PreferencesController } from './presentation/preferences.controller';
import { UpdatePreferences } from './application/use-cases/update-preferences.use-case';
import { PreferencePolicyEngine } from './application/validation/preference.policy-engine';
import { PreferenceRuleRegistry } from './domain/policy/preference.rule-registry';
import { PREFERENCES_REPOSITORY } from './application/repositories/preferences.repository.interface';
import { PrismaPreferencesRepository } from './infrastructure/repositories/prisma-preferences.repository';
import { CreatePreferences } from './application/use-cases/create-preferences.use-case';
import { GetPreferences } from './application/use-cases/get-preferences.use-case';
import { InitializeDefaults } from './application/use-cases/initialize-defaults.use-case';
import { ManagePreferencesLifecycle } from './application/use-cases/manage-preferences-lifecycle.use-case';

@Module({
  controllers: [PreferencesController],
  providers: [
    { provide: PREFERENCE_CACHE, useClass: MemoryPreferenceCache },
    PreferenceMetricsService,
    PreferenceHealthIndicator,
    UpdatePreferences,
    PreferencePolicyEngine,
    PreferenceRuleRegistry,
    { provide: PREFERENCES_REPOSITORY, useClass: PrismaPreferencesRepository },
    CreatePreferences,
    GetPreferences,
    InitializeDefaults,
    ManagePreferencesLifecycle
  ],
})
export class PreferencesModule {}
