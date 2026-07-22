import { Injectable } from '@nestjs/common';
import { LocaleRuleRegistry } from '../../domain/policy/locale-rule.registry';
import { 
  UnsupportedLocaleException, 
  UnsupportedLanguageException, 
  UnsupportedTimezoneException 
} from '../errors/localization.errors';
import { InvalidLocalizationPolicyException } from '../errors/policy.errors';

@Injectable()
export class LocalizationValidationService {
  constructor(private readonly registry: LocaleRuleRegistry) {}

  validate(payload: any): void {
    if (payload.localeCode && !this.registry.isLocaleSupported(payload.localeCode)) {
      throw new UnsupportedLocaleException(payload.localeCode);
    }
    
    if (payload.languageCode && !this.registry.isLanguageSupported(payload.languageCode)) {
      throw new UnsupportedLanguageException(payload.languageCode);
    }

    if (payload.timezone && !this.registry.isTimezoneSupported(payload.timezone)) {
      throw new UnsupportedTimezoneException(payload.timezone);
    }

    // Direction Logic validation
    if (payload.languageCode && payload.textDirection) {
      const isRtlLang = this.registry.isRtlLanguage(payload.languageCode);
      if (isRtlLang && payload.textDirection === 'LTR') {
        throw new InvalidLocalizationPolicyException('Language is strictly RTL, cannot force LTR');
      }
      if (!isRtlLang && payload.textDirection === 'RTL') {
        throw new InvalidLocalizationPolicyException('Language is strictly LTR, cannot force RTL');
      }
    }
  }
}
