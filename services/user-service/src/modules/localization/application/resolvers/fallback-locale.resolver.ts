import { Injectable } from '@nestjs/common';

@Injectable()
export class FallbackLocaleResolver {
  getFallbackContext() {
    return {
      localeCode: 'en-US',
      languageCode: 'en',
      countryCode: 'US',
      timezone: 'UTC',
      dateFormat: 'YYYY-MM-DD',
      timeFormat: '24h',
      numberFormat: 'en-US',
      measurementSystem: 'METRIC',
      calendarSystem: 'GREGORIAN',
      textDirection: 'LTR'
    };
  }
}
