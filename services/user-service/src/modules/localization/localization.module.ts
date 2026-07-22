import { LocalizationPolicyEngine } from './application/policy/localization-policy.engine';
import { LocalizationValidationService } from './application/validation/localization-validation.service';
import { LocaleResolver } from './application/resolvers/locale.resolver';
import { FallbackLocaleResolver } from './application/resolvers/fallback-locale.resolver';
import { LocaleRuleRegistry } from './domain/policy/locale-rule.registry';

import { Module } from '@nestjs/common';
import { LOCALIZATION_CACHE } from './infrastructure/cache/localization.cache.interface';
import { MemoryLocalizationCache } from './infrastructure/cache/memory-localization.cache';
import { LocalizationMetricsService } from './infrastructure/observability/localization.metrics.service';
import { LocalizationHealthIndicator } from './infrastructure/observability/localization.health.indicator';
import { LOCALIZATION_REPOSITORY } from './application/repositories/localization.repository.interface';
import { PrismaLocalizationRepository } from './infrastructure/repositories/prisma-localization.repository';
import { CreateLocale } from './application/use-cases/create-locale.use-case';
import { GetLocale } from './application/use-cases/get-locale.use-case';
import { UpdateLocale } from './application/use-cases/update-locale.use-case';
import { ResetLocale } from './application/use-cases/reset-locale.use-case';
import { LocalizationController } from './presentation/localization.controller';

@Module({
  controllers: [LocalizationController],
  providers: [
    { provide: LOCALIZATION_CACHE, useClass: MemoryLocalizationCache },
    LocalizationMetricsService,
    LocalizationHealthIndicator,
    LocalizationPolicyEngine,
    LocalizationValidationService,
    LocaleResolver,
    FallbackLocaleResolver,
    LocaleRuleRegistry,
    { provide: LOCALIZATION_REPOSITORY, useClass: PrismaLocalizationRepository },
    CreateLocale,
    GetLocale,
    UpdateLocale,
    ResetLocale
  ]
})
export class LocalizationModule {}
