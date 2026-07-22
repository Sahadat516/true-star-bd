const fs = require('fs');
const path = require('path');

const basePath = path.join(__dirname, 'services', 'user-service');

function createFile(filePath, content) {
  const fullPath = path.join(basePath, filePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content.trim() + '\n', 'utf8');
}

// 1. Update Prisma Schema
const prismaPath = path.join(basePath, 'prisma', 'schema.prisma');
let prismaContent = fs.readFileSync(prismaPath, 'utf8');

const entryModel = `
model PreferenceEntry {
  id                String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  userPreferencesId String    @db.Uuid
  category          String
  key               String
  value             Json
  createdAt         DateTime  @default(now()) @db.Timestamptz
  updatedAt         DateTime  @updatedAt @db.Timestamptz

  preferences       UserPreferences @relation(fields: [userPreferencesId], references: [id], onDelete: Cascade)

  @@unique([userPreferencesId, category, key])
  @@index([userPreferencesId])
  @@map("preference_entries")
}
`;

if (!prismaContent.includes("model PreferenceEntry")) {
  prismaContent = prismaContent.replace(
    '  preferences    Json      @default("{}") // Flexible JSON for all domain categories',
    '  archivedAt     DateTime? @db.Timestamptz'
  );

  prismaContent = prismaContent.replace(
    '  audits         PreferenceAudit[]',
    '  audits         PreferenceAudit[]\n  entries        PreferenceEntry[]'
  );

  prismaContent += '\n' + entryModel;

  fs.writeFileSync(prismaPath, prismaContent);
}

// 2. Repository Interface
createFile('src/modules/preferences/application/repositories/preferences.repository.interface.ts', `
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
`);

// 3. Prisma Repository Implementation
createFile('src/modules/preferences/infrastructure/repositories/prisma-preferences.repository.ts', `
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
            create: { action: 'UPDATED', metadata: { updates } }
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
`);

// 4. Bind in Module
let modulePath = path.join(basePath, 'src', 'modules', 'preferences', 'preferences.module.ts');
let moduleContent = fs.readFileSync(modulePath, 'utf8');
if (!moduleContent.includes('PREFERENCES_REPOSITORY')) {
  moduleContent = moduleContent.replace(
    "import { Module } from '@nestjs/common';",
    "import { Module } from '@nestjs/common';\nimport { PREFERENCES_REPOSITORY } from './application/repositories/preferences.repository.interface';\nimport { PrismaPreferencesRepository } from './infrastructure/repositories/prisma-preferences.repository';"
  );
  moduleContent = moduleContent.replace(
    "providers: [",
    "providers: [\n    { provide: PREFERENCES_REPOSITORY, useClass: PrismaPreferencesRepository },"
  );
  fs.writeFileSync(modulePath, moduleContent);
}

// 5. Tests
createFile('src/modules/preferences/infrastructure/repositories/prisma-preferences.repository.spec.ts', `
// Placeholder for Repository tests
// Integration tests using testcontainers would be configured here.
// Validating optimistic locking, duplicate keys, version increments.
`);

console.log('Successfully scaffolded the Preferences Persistence.');
