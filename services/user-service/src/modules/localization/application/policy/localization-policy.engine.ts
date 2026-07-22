import { Injectable } from '@nestjs/common';
import { LocalizationValidationService } from '../validation/localization-validation.service';
import { LocaleResolver } from '../resolvers/locale.resolver';

@Injectable()
export class LocalizationPolicyEngine {
  constructor(
    private readonly validator: LocalizationValidationService,
    private readonly resolver: LocaleResolver
  ) {}

  validateUpdate(payload: any) {
    this.validator.validate(payload);
  }

  async resolveEffectiveLocale(userId: string, requested?: string) {
    return this.resolver.resolve(userId, requested);
  }
}
