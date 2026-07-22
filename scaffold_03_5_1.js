const fs = require('fs');
const path = require('path');

const basePath = path.join(__dirname, 'services', 'user-service');

function createFile(filePath, content) {
  const fullPath = path.join(basePath, filePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content.trim() + '\n', 'utf8');
}

// 1. Prisma Schema Update for Localization
const prismaPath = path.join(basePath, 'prisma', 'schema.prisma');
let prismaContent = fs.readFileSync(prismaPath, 'utf8');

const localizationModel = `
model Localization {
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
}

model LocalizationAudit {
  id                String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  localizationId    String    @db.Uuid
  action            String
  metadata          Json?
  createdAt         DateTime  @default(now()) @db.Timestamptz

  localization      Localization @relation(fields: [localizationId], references: [id], onDelete: Cascade)

  @@index([localizationId])
  @@map("localization_audits")
}
`;

if (!prismaContent.includes("model Localization")) {
  prismaContent += '\n' + localizationModel;
  
  if (!prismaContent.includes("localization      Localization?")) {
    prismaContent = prismaContent.replace(
      'preferences       UserPreferences?',
      'preferences       UserPreferences?\n  localization      Localization?'
    );
  }
  fs.writeFileSync(prismaPath, prismaContent);
}

// 2. Repository Interface
createFile('src/modules/localization/application/repositories/localization.repository.interface.ts', `
import { Localization } from '@prisma/client';

export interface UpdateLocalizationPayload {
  localeCode?: string;
  languageCode?: string;
  countryCode?: string;
  timezoneCode?: string;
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
  exists(userId: string): Promise<boolean>;
}

export const LOCALIZATION_REPOSITORY = 'LOCALIZATION_REPOSITORY';
`);

// 3. Repository Implementation
createFile('src/modules/localization/infrastructure/repositories/prisma-localization.repository.ts', `
import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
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
          timezoneCode: 'UTC',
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

  async exists(userId: string): Promise<boolean> {
    const count = await prisma.localization.count({ where: { userId } });
    return count > 0;
  }
}
`);

// 4. Use Cases
createFile('src/modules/localization/application/use-cases/create-locale.use-case.ts', `
import { Injectable, Inject } from '@nestjs/common';
import { LOCALIZATION_REPOSITORY, ILocalizationRepository } from '../repositories/localization.repository.interface';

@Injectable()
export class CreateLocale {
  constructor(@Inject(LOCALIZATION_REPOSITORY) private readonly repo: ILocalizationRepository) {}
  execute(userId: string) {
    return this.repo.create(userId);
  }
}
`);

createFile('src/modules/localization/application/use-cases/get-locale.use-case.ts', `
import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { LOCALIZATION_REPOSITORY, ILocalizationRepository } from '../repositories/localization.repository.interface';

@Injectable()
export class GetLocale {
  constructor(@Inject(LOCALIZATION_REPOSITORY) private readonly repo: ILocalizationRepository) {}
  async execute(userId: string) {
    const loc = await this.repo.findByUser(userId);
    if (!loc) throw new NotFoundException('Localization not found');
    return loc;
  }
}
`);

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

createFile('src/modules/localization/application/use-cases/reset-locale.use-case.ts', `
import { Injectable, Inject } from '@nestjs/common';
import { LOCALIZATION_REPOSITORY, ILocalizationRepository } from '../repositories/localization.repository.interface';

@Injectable()
export class ResetLocale {
  constructor(@Inject(LOCALIZATION_REPOSITORY) private readonly repo: ILocalizationRepository) {}
  execute(userId: string) {
    return this.repo.reset(userId);
  }
}
`);

// 5. Update Module
const modulePath = path.join(basePath, 'src', 'modules', 'localization', 'localization.module.ts');
let moduleContent = fs.readFileSync(modulePath, 'utf8');

// Strip out the old controller if we created it previously in our autonomous mock
if (moduleContent.includes('LocalizationController')) {
  moduleContent = `
import { Module } from '@nestjs/common';
import { LOCALIZATION_REPOSITORY } from './application/repositories/localization.repository.interface';
import { PrismaLocalizationRepository } from './infrastructure/repositories/prisma-localization.repository';
import { CreateLocale } from './application/use-cases/create-locale.use-case';
import { GetLocale } from './application/use-cases/get-locale.use-case';
import { UpdateLocale } from './application/use-cases/update-locale.use-case';
import { ResetLocale } from './application/use-cases/reset-locale.use-case';

@Module({
  providers: [
    { provide: LOCALIZATION_REPOSITORY, useClass: PrismaLocalizationRepository },
    CreateLocale,
    GetLocale,
    UpdateLocale,
    ResetLocale
  ]
})
export class LocalizationModule {}
`;
  fs.writeFileSync(modulePath, moduleContent);
}

// 6. Documentation
createFile('docs/USER_LOCALIZATION_DOMAIN.md', `
# User Localization Domain Foundation (Sprint 03.5.1)

## Architecture Decision Record (ADR)
* **Status**: Accepted
* **Context**: We need to standardize localization parameters (Timezones, Formatting, Calendars, RTL/LTR) for users to ensure uniform rendering across all regional tenants.
* **Decision**: We create an explicit \`Localization\` table with strongly typed relational structure and optimistic locking (\`version\`), decoupling this complexity from the generic User Profile or dynamic Preferences engine.

## Domain Model
\`\`\`mermaid
erDiagram
    UserProfile ||--o| Localization : has
    Localization ||--o{ LocalizationAudit : tracks
    Localization {
        uuid id
        uuid userId
        string localeCode
        string languageCode
        string countryCode
        string timezoneCode
        string dateFormat
        string textDirection
        int version
    }
\`\`\`
`);

console.log('Successfully scaffolded the Localization Foundation (03.5.1).');
