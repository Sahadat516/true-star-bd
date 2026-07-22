import { Injectable, Logger } from '@nestjs/common';
import { IPreferenceCache } from './preference.cache.interface';
import { UserPreferences, PreferenceEntry } from '@prisma/client';

@Injectable()
export class MemoryPreferenceCache implements IPreferenceCache {
  private cache = new Map<string, { data: any, expiresAt: number }>();
  private readonly logger = new Logger(MemoryPreferenceCache.name);

  async get(userId: string): Promise<(UserPreferences & { entries: PreferenceEntry[] }) | null> {
    const hit = this.cache.get(userId);
    if (!hit) return null;
    if (Date.now() > hit.expiresAt) {
      this.cache.delete(userId);
      return null;
    }
    return hit.data;
  }

  async set(userId: string, data: UserPreferences & { entries: PreferenceEntry[] }, ttlSeconds = 300): Promise<void> {
    this.cache.set(userId, { data, expiresAt: Date.now() + (ttlSeconds * 1000) });
  }

  async invalidate(userId: string): Promise<void> {
    this.cache.delete(userId);
    this.logger.log(`Cache invalidated for user: ${userId}`);
  }
}
