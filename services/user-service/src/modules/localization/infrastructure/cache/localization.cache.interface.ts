import { Localization } from '@prisma/client';

export interface ILocalizationCache {
  get(userId: string): Promise<Localization | null>;
  set(userId: string, data: Localization, ttlSeconds?: number): Promise<void>;
  invalidate(userId: string): Promise<void>;
}

export const LOCALIZATION_CACHE = 'LOCALIZATION_CACHE';
