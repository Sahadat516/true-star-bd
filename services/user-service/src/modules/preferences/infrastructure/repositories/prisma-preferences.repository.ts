import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaClient, UserPreferences, PreferenceEntry } from '@prisma/client';
import { IPreferencesRepository, UpdatePreferencesPayload } from '../../application/repositories/preferences.repository.interface';

const prisma = new PrismaClient();

@Injectable()
export class PrismaPreferencesRepository implements IPreferencesRepository {
  
  async create(userId: string): Promise<UserPreferences> {
    const existing = await this.exists(userId);
    if (existing) throw new ConflictException('Preferences already exist');

    return prisma.userPreferences.create({
      data: {
        userId,
        audits: {
          create: { action: 'CREATED' }
        }
      }
    });
  }

  async findByUserId(userId: string): Promise<(UserPreferences & { entries: PreferenceEntry[] }) | null> {
    return prisma.userPreferences.findUnique({
      where: { userId },
      include: { entries: true }
    });
  }

  async update(userId: string, updates: UpdatePreferencesPayload[], currentVersion: number): Promise<UserPreferences> {
    // Optimistic locking approach using Prisma nested writes and transactions
    return prisma.$transaction(async (tx) => {
      const pref = await tx.userPreferences.findUnique({ where: { userId } });
      if (!pref) throw new NotFoundException('Preferences not found');
      if (pref.version !== currentVersion) {
        throw new ConflictException('Optimistic lock failed: version mismatch');
      }

      // Upsert entries
      for (const update of updates) {
        const existingEntry = await tx.preferenceEntry.findUnique({
          where: {
            userPreferencesId_category_key: {
              userPreferencesId: pref.id,
              category: update.category,
              key: update.key
            }
          }
        });

        if (existingEntry) {
          await tx.preferenceEntry.update({
            where: { id: existingEntry.id },
            data: { value: update.value }
          });
        } else {
          await tx.preferenceEntry.create({
            data: {
              userPreferencesId: pref.id,
              category: update.category,
              key: update.key,
              value: update.value
            }
          });
        }
      }

      // Increment version and audit
      return tx.userPreferences.update({
        where: { id: pref.id },
        data: {
          version: { increment: 1 },
          audits: {
            create: { action: 'UPDATED', metadata: { updates: updates as any } }
          }
        }
      });
    });
  }

  async archive(userId: string): Promise<UserPreferences> {
    const pref = await prisma.userPreferences.findUnique({ where: { userId } });
    if (!pref) throw new NotFoundException('Preferences not found');

    return prisma.userPreferences.update({
      where: { id: pref.id },
      data: {
        status: 'ARCHIVED',
        archivedAt: new Date(),
        audits: { create: { action: 'ARCHIVED' } }
      }
    });
  }

  async restore(userId: string): Promise<UserPreferences> {
    const pref = await prisma.userPreferences.findUnique({ where: { userId } });
    if (!pref) throw new NotFoundException('Preferences not found');

    return prisma.userPreferences.update({
      where: { id: pref.id },
      data: {
        status: 'ACTIVE',
        archivedAt: null,
        audits: { create: { action: 'RESTORED' } }
      }
    });
  }

  async exists(userId: string): Promise<boolean> {
    const count = await prisma.userPreferences.count({ where: { userId } });
    return count > 0;
  }
}
