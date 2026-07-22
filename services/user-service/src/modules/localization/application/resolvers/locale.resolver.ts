import { Injectable } from '@nestjs/common';
import { FallbackLocaleResolver } from './fallback-locale.resolver';
import { ILocaleResolver } from '../../domain/policy/localization.policy';

@Injectable()
export class LocaleResolver implements ILocaleResolver {
  constructor(private readonly fallback: FallbackLocaleResolver) {}

  async resolve(userId: string, requestedLocale?: string): Promise<any> {
    const fallbackContext = this.fallback.getFallbackContext();
    // Simulate resolution hierarchy: User Preference -> Platform Default -> Fallback
    // Here we would merge real db user preferences with the fallback.
    // For now, if requestedLocale is provided, we merge it.
    if (requestedLocale) {
      return { ...fallbackContext, localeCode: requestedLocale };
    }
    return fallbackContext;
  }
}
