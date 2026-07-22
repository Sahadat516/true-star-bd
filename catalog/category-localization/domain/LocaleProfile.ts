import { LocaleCode, LanguageCode, RegionCode } from './ValueObjects';

export class LocaleProfile {
  constructor(
    public readonly code: LocaleCode,
    public readonly language: LanguageCode,
    public readonly region: RegionCode,
    public isRTL: boolean = false
  ) {}
}\n