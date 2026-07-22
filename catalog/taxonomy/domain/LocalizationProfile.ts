export class LocalizationProfile {
  constructor(
    public locales: string[] = ['en-US'],
    public defaultLocale: string = 'en-US',
    public translations: Record<string, any> = {}
  ) {}
}\n