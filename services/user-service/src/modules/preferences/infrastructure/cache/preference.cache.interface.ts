import { UserPreferences, PreferenceEntry } from '@prisma/client';

export interface IPreferenceCache {
  get(userId: string): Promise<(UserPreferences & { entries: PreferenceEntry[] }) | null>;
  set(userId: string, data: UserPreferences & { entries: PreferenceEntry[] }, ttlSeconds?: number): Promise<void>;
  invalidate(userId: string): Promise<void>;
}

export const PREFERENCE_CACHE = 'PREFERENCE_CACHE';
