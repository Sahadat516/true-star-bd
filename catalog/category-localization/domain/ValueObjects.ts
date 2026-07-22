export class LocalizationId { constructor(public readonly value: string) {} }
export class LocaleCode { constructor(public readonly value: string) {} }
export class LanguageCode { constructor(public readonly value: string) {} }
export class RegionCode { constructor(public readonly value: string) {} }
export class TranslationId { constructor(public readonly value: string) {} }
export class LocalizationVersionId { constructor(public readonly value: number) {} }

export enum LocalizationStatus { DRAFT = 'DRAFT', ACTIVE = 'ACTIVE', ARCHIVED = 'ARCHIVED' }
export enum TranslationStatus { PENDING = 'PENDING', TRANSLATED = 'TRANSLATED', VERIFIED = 'VERIFIED' }\n