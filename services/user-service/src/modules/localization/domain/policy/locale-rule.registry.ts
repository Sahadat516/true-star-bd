import { Injectable } from '@nestjs/common';

@Injectable()
export class LocaleRuleRegistry {
  private supportedLocales = new Set(['en-US', 'fr-FR', 'ar-AE', 'es-ES']);
  private supportedLanguages = new Set(['en', 'fr', 'ar', 'es']);
  private supportedTimezones = new Set(['UTC', 'America/New_York', 'Europe/Paris', 'Asia/Dubai']);
  private rightToLeftLanguages = new Set(['ar', 'he', 'fa', 'ur']);

  isLocaleSupported(locale: string): boolean {
    return this.supportedLocales.has(locale);
  }

  isLanguageSupported(lang: string): boolean {
    return this.supportedLanguages.has(lang);
  }

  isTimezoneSupported(tz: string): boolean {
    return this.supportedTimezones.has(tz);
  }

  isRtlLanguage(lang: string): boolean {
    return this.rightToLeftLanguages.has(lang);
  }
}
