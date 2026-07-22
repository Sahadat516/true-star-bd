import { Injectable, Logger } from '@nestjs/common';
import { ILocalizationCache } from './localization.cache.interface';
import { Localization } from '@prisma/client';

@Injectable()
export class MemoryLocalizationCache implements ILocalizationCache {
  private cache = new Map<string, { data: Localization, expiresAt: number }>();
  private readonly logger = new Logger(MemoryLocalizationCache.name);

  async get(userId: string): Promise<Localization | null> {
    const hit = this.cache.get(userId);
    if (!hit) return null;
    if (Date.now() > hit.expiresAt) {
      this.cache.delete(userId);
      return null;
    }
    return hit.data;
  }

  async set(userId: string, data: Localization, ttlSeconds = 300): Promise<void> {
    this.cache.set(userId, { data, expiresAt: Date.now() + (ttlSeconds * 1000) });
  }

  async invalidate(userId: string): Promise<void> {
    this.cache.delete(userId);
    this.logger.log(`Localization cache invalidated for user: ${userId}`);
  }
}
