import { LocaleProfile } from './LocaleProfile';
import { TranslationEntry } from './TranslationEntry';

export class LocalizedCategory {
  public futureLocalizedSEO: Record<string, any> = {};
  public futureAITranslation: Record<string, any> = {};
  public futureRegionalPublishing: Record<string, any> = {};

  constructor(
    public locale: LocaleProfile,
    public translation: TranslationEntry
  ) {}
}\n