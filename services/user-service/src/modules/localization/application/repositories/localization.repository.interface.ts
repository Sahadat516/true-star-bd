import { Localization } from '@prisma/client';

export interface UpdateLocalizationPayload {
  localeCode?: string;
  languageCode?: string;
  countryCode?: string;
  regionCode?: string;
  timezone?: string;
  dateFormat?: string;
  timeFormat?: string;
  numberFormat?: string;
  measurementSystem?: string;
  calendarSystem?: string;
  textDirection?: string;
  metadata?: any;
}

export interface ILocalizationRepository {
  create(userId: string): Promise<Localization>;
  findByUser(userId: string): Promise<Localization | null>;
  update(userId: string, payload: UpdateLocalizationPayload, version: number): Promise<Localization>;
  reset(userId: string): Promise<Localization>;
  archive(userId: string): Promise<Localization>;
  restore(userId: string): Promise<Localization>;
  exists(userId: string): Promise<boolean>;
}

export const LOCALIZATION_REPOSITORY = 'LOCALIZATION_REPOSITORY';
