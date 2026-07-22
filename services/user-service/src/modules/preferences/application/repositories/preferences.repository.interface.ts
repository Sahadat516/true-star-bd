import { UserPreferences, PreferenceEntry } from '@prisma/client';

export interface UpdatePreferencesPayload {
  category: string;
  key: string;
  value: any;
}

export interface IPreferencesRepository {
  create(userId: string): Promise<UserPreferences>;
  findByUserId(userId: string): Promise<(UserPreferences & { entries: PreferenceEntry[] }) | null>;
  update(userId: string, updates: UpdatePreferencesPayload[], currentVersion: number): Promise<UserPreferences>;
  archive(userId: string): Promise<UserPreferences>;
  restore(userId: string): Promise<UserPreferences>;
  exists(userId: string): Promise<boolean>;
}

export const PREFERENCES_REPOSITORY = 'PREFERENCES_REPOSITORY';
