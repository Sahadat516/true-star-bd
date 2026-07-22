import { LocalizationId } from './ValueObjects';
import { LocalizedCategory } from './LocalizedCategory';
import { FallbackPolicy } from './FallbackPolicy';
import { LocalizationLifecycle } from './LocalizationLifecycle';
import { LocalizationVersion } from './LocalizationVersion';
import { LocalizationValidationService } from './LocalizationValidationService';

export class CategoryLocalizationAggregate {
  constructor(
    public readonly id: LocalizationId,
    public readonly categoryId: string,
    public localizations: LocalizedCategory[] = [],
    public fallbackPolicy: FallbackPolicy,
    public lifecycle: LocalizationLifecycle,
    public version: LocalizationVersion
  ) {
    FallbackPolicy.validate(this.fallbackPolicy);
    LocalizationValidationService.validateLocales(this);
  }

  updateLocalizations(newLocalizations: LocalizedCategory[]) {
    this.localizations = newLocalizations;
    LocalizationValidationService.validateLocales(this);
    this.version.increment();
  }

  updateFallbackPolicy(newPolicy: FallbackPolicy) {
    FallbackPolicy.validate(newPolicy);
    this.fallbackPolicy = newPolicy;
    this.version.increment();
  }

  archive() {
    this.lifecycle.archive();
    this.version.increment();
  }

  restore() {
    this.lifecycle.restore();
    this.version.increment();
  }
}\n