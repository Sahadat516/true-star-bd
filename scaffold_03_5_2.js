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

// Replace the Localization model block
const oldLocalizationModel = `model Localization {
  id                String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  userId            String    @unique @db.Uuid
  localeCode        String    @default("en-US")
  languageCode      String    @default("en")
  countryCode       String    @default("US")
  timezoneCode      String    @default("UTC")
  dateFormat        String    @default("YYYY-MM-DD")
  timeFormat        String    @default("24h")
  numberFormat      String    @default("en-US")
  measurementSystem String    @default("METRIC")
  calendarSystem    String    @default("GREGORIAN")
  textDirection     String    @default("LTR")
  version           Int       @default(1)
  isActive          Boolean   @default(true)
  metadata          Json?
  
  createdAt         DateTime  @default(now()) @db.Timestamptz
  updatedAt         DateTime  @updatedAt @db.Timestamptz
  deletedAt         DateTime? @db.Timestamptz

  userProfile       UserProfile @relation(fields: [userId], references: [id], onDelete: Cascade)
  audits            LocalizationAudit[]

  @@map("localizations")
}`;

const newLocalizationModel = `model Localization {
  id                String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  userId            String    @unique @db.Uuid
  localeCode        String    @default("en-US")
  languageCode      String    @default("en")
  countryCode       String    @default("US")
  regionCode        String?
  timezone          String    @default("UTC")
  dateFormat        String    @default("YYYY-MM-DD")
  timeFormat        String    @default("24h")
  numberFormat      String    @default("en-US")
  measurementSystem String    @default("METRIC")
  calendarSystem    String    @default("GREGORIAN")
  textDirection     String    @default("LTR")
  version           Int       @default(1)
  isActive          Boolean   @default(true)
  metadata          Json?
  
  createdAt         DateTime  @default(now()) @db.Timestamptz
  updatedAt         DateTime  @updatedAt @db.Timestamptz
  archivedAt        DateTime? @db.Timestamptz

  userProfile       UserProfile @relation(fields: [userId], references: [id], onDelete: Cascade)
  audits            LocalizationAudit[]

  @@map("localizations")
}`;

if (prismaContent.includes("deletedAt         DateTime? @db.Timestamptz")) {
  prismaContent = prismaContent.replace(oldLocalizationModel, newLocalizationModel);
  fs.writeFileSync(prismaPath, prismaContent);
}

// 2. Update Repository Interface
createFile('src/modules/localization/application/repositories/localization.repository.interface.ts', `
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
`);

// 3. Update Repository Implementation
createFile('src/modules/localization/infrastructure/repositories/prisma-localization.repository.ts', `
import { Injectable, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaClient, Localization } from '@prisma/client';
import { ILocalizationRepository, UpdateLocalizationPayload } from '../../application/repositories/localization.repository.interface';

const prisma = new PrismaClient();

@Injectable()
export class PrismaLocalizationRepository implements ILocalizationRepository {
  
  async create(userId: string): Promise<Localization> {
    const existing = await this.exists(userId);
    if (existing) throw new ConflictException('Localization context already exists');

    return prisma.localization.create({
      data: {
        userId,
        audits: {
          create: { action: 'CREATED' }
        }
      }
    });
  }

  async findByUser(userId: string): Promise<Localization | null> {
    return prisma.localization.findUnique({ where: { userId } });
  }

  async update(userId: string, payload: UpdateLocalizationPayload, version: number): Promise<Localization> {
    this.validateFormat(payload);

    return prisma.$transaction(async (tx) => {
      const loc = await tx.localization.findUnique({ where: { userId } });
      if (!loc) throw new NotFoundException('Localization not found');
      if (loc.version !== version) throw new ConflictException('Optimistic lock failed');

      return tx.localization.update({
        where: { id: loc.id },
        data: {
          ...payload,
          version: { increment: 1 },
          audits: {
            create: { action: 'UPDATED', metadata: payload as any }
          }
        }
      });
    });
  }

  async reset(userId: string): Promise<Localization> {
    return prisma.$transaction(async (tx) => {
      const loc = await tx.localization.findUnique({ where: { userId } });
      if (!loc) throw new NotFoundException('Localization not found');

      return tx.localization.update({
        where: { id: loc.id },
        data: {
          localeCode: 'en-US',
          languageCode: 'en',
          countryCode: 'US',
          regionCode: null,
          timezone: 'UTC',
          dateFormat: 'YYYY-MM-DD',
          timeFormat: '24h',
          numberFormat: 'en-US',
          measurementSystem: 'METRIC',
          calendarSystem: 'GREGORIAN',
          textDirection: 'LTR',
          version: { increment: 1 },
          audits: {
            create: { action: 'RESET_TO_DEFAULTS' }
          }
        }
      });
    });
  }

  async archive(userId: string): Promise<Localization> {
    return prisma.$transaction(async (tx) => {
      const loc = await tx.localization.findUnique({ where: { userId } });
      if (!loc) throw new NotFoundException('Localization not found');

      return tx.localization.update({
        where: { id: loc.id },
        data: {
          isActive: false,
          archivedAt: new Date(),
          audits: { create: { action: 'ARCHIVED' } }
        }
      });
    });
  }

  async restore(userId: string): Promise<Localization> {
    return prisma.$transaction(async (tx) => {
      const loc = await tx.localization.findUnique({ where: { userId } });
      if (!loc) throw new NotFoundException('Localization not found');

      return tx.localization.update({
        where: { id: loc.id },
        data: {
          isActive: true,
          archivedAt: null,
          audits: { create: { action: 'RESTORED' } }
        }
      });
    });
  }

  async exists(userId: string): Promise<boolean> {
    const count = await prisma.localization.count({ where: { userId } });
    return count > 0;
  }

  private validateFormat(payload: UpdateLocalizationPayload) {
    if (payload.languageCode && !/^[a-z]{2,3}$/.test(payload.languageCode)) {
      throw new BadRequestException('Invalid language code format. Expected ISO 639-1.');
    }
    if (payload.countryCode && !/^[A-Z]{2}$/.test(payload.countryCode)) {
      throw new BadRequestException('Invalid country code format. Expected ISO 3166-1 alpha-2.');
    }
    if (payload.localeCode && !/^[a-z]{2,3}-[A-Z]{2}$/.test(payload.localeCode)) {
      throw new BadRequestException('Invalid locale code format. Expected xx-XX.');
    }
  }
}
`);

// 4. Update the Update Use Case to handle archive / restore logic if we needed it (but requirements say stop after repository layer, no APIs, no localization engine). We already created get/create/update/reset usecases in 03.5.1 so let's just make sure update-locale has the right imports.
createFile('src/modules/localization/application/use-cases/update-locale.use-case.ts', `
import { Injectable, Inject } from '@nestjs/common';
import { LOCALIZATION_REPOSITORY, ILocalizationRepository, UpdateLocalizationPayload } from '../repositories/localization.repository.interface';

@Injectable()
export class UpdateLocale {
  constructor(@Inject(LOCALIZATION_REPOSITORY) private readonly repo: ILocalizationRepository) {}
  execute(userId: string, payload: UpdateLocalizationPayload, version: number) {
    return this.repo.update(userId, payload, version);
  }
}
`);

// Create tests stub
createFile('src/modules/localization/infrastructure/repositories/prisma-localization.repository.spec.ts', `
// 1. Verify: Single localization per user
// 2. Verify: Update preserves history
// 3. Verify: Reset restores defaults
// 4. Verify: Optimistic locking prevents stale updates
// 5. Verify: Constraints enforced
`);

createFile('docs/USER_LOCALIZATION_PERSISTENCE.md', `
# Localization Persistence Design Notes (Sprint 03.5.2)

## Migration Notes
* A rollback will require removing \`regionCode\` and restoring \`timezoneCode\` along with renaming \`archivedAt\` back to \`deletedAt\`. 
* Ensure optimistic locking (\`version\`) is correctly evaluated by all UI clients before performing an update.

## Repository Update Documentation
* **PrismaLocalizationRepository** now implements internal \`validateFormat()\` guards. These run **before** the Prisma transaction begins, dropping bad queries immediately to protect DB load.
* Full Audit lifecycle is captured: \`CREATED\`, \`UPDATED\`, \`RESET_TO_DEFAULTS\`, \`ARCHIVED\`, \`RESTORED\`.
`);

console.log('Successfully scaffolded Localization Persistence (03.5.2).');
