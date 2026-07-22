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

const prefModels = `
model UserPreferences {
  id             String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  userId         String    @unique @db.Uuid
  preferences    Json      @default("{}") // Flexible JSON for all domain categories
  version        Int       @default(1)
  status         String    @default("ACTIVE") // ACTIVE, ARCHIVED
  createdAt      DateTime  @default(now()) @db.Timestamptz
  updatedAt      DateTime  @updatedAt @db.Timestamptz

  userProfile    UserProfile @relation(fields: [userId], references: [id], onDelete: Cascade)
  audits         PreferenceAudit[]

  @@map("user_preferences")
}

model PreferenceAudit {
  id                String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  userPreferencesId String    @db.Uuid
  action            String
  metadata          Json?
  createdAt         DateTime  @default(now()) @db.Timestamptz

  preferences       UserPreferences @relation(fields: [userPreferencesId], references: [id], onDelete: Cascade)

  @@map("preference_audits")
}
`;

if (!prismaContent.includes("model UserPreferences")) {
  prismaContent += '\n' + prefModels;
  
  if (!prismaContent.includes("preferences       UserPreferences?")) {
    prismaContent = prismaContent.replace(
      'avatar            Avatar?',
      'avatar            Avatar?\n  preferences       UserPreferences?'
    );
  }

  fs.writeFileSync(prismaPath, prismaContent);
}

// 2. Events definition update
const eventsPath = path.join(basePath, 'src', 'shared', 'events', 'domain-events.ts');
let eventsContent = fs.readFileSync(eventsPath, 'utf8');
const prefEvents = `
export class PreferencesCreatedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly preferencesId: string) {}
}
export class PreferencesInitializedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly preferencesId: string) {}
}
export class PreferencesArchivedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly preferencesId: string) {}
}
export class PreferencesRestoredEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly preferencesId: string) {}
}
`;
if (!eventsContent.includes("PreferencesCreatedEvent")) {
  fs.writeFileSync(eventsPath, eventsContent + "\n" + prefEvents);
}

// 3. Use Cases
createFile('src/modules/preferences/application/use-cases/create-preferences.use-case.ts', `
import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PreferencesCreatedEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class CreatePreferences {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async execute(userId: string, correlationId: string) {
    const user = await prisma.userProfile.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User profile not found');

    const existing = await prisma.userPreferences.findUnique({ where: { userId } });
    if (existing) {
      throw new ConflictException('Preferences for this user already exist.');
    }

    const preferences = await prisma.userPreferences.create({
      data: {
        userId,
        preferences: {},
        audits: {
          create: { action: 'CREATED' }
        }
      }
    });

    this.eventEmitter.emit('preferences.created', new PreferencesCreatedEvent(correlationId, userId, preferences.id));
    return preferences;
  }
}
`);

createFile('src/modules/preferences/application/use-cases/initialize-defaults.use-case.ts', `
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PreferencesInitializedEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class InitializeDefaults {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async execute(userId: string, correlationId: string) {
    let pref = await prisma.userPreferences.findUnique({ where: { userId } });
    if (!pref) throw new NotFoundException('Preferences collection not found');

    const defaultPayload = {
      theme: 'SYSTEM',
      language: 'en-US',
      notifications: {
        email: true,
        push: false
      }
    };

    const updated = await prisma.userPreferences.update({
      where: { userId },
      data: {
        preferences: defaultPayload,
        version: { increment: 1 },
        audits: {
          create: { action: 'INITIALIZED_DEFAULTS', metadata: defaultPayload }
        }
      }
    });

    this.eventEmitter.emit('preferences.initialized', new PreferencesInitializedEvent(correlationId, userId, updated.id));
    return updated;
  }
}
`);

createFile('src/modules/preferences/application/use-cases/get-preferences.use-case.ts', `
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

@Injectable()
export class GetPreferences {
  async execute(userId: string) {
    const preferences = await prisma.userPreferences.findUnique({ where: { userId } });
    if (!preferences) throw new NotFoundException('Preferences not found for this user');
    return preferences;
  }
}
`);

createFile('src/modules/preferences/application/use-cases/manage-preferences-lifecycle.use-case.ts', `
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PreferencesArchivedEvent, PreferencesRestoredEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class ManagePreferencesLifecycle {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async archive(userId: string, correlationId: string) {
    const pref = await prisma.userPreferences.findUnique({ where: { userId } });
    if (!pref) throw new NotFoundException('Preferences not found');

    const updated = await prisma.userPreferences.update({
      where: { userId },
      data: {
        status: 'ARCHIVED',
        audits: { create: { action: 'ARCHIVED' } }
      }
    });

    this.eventEmitter.emit('preferences.archived', new PreferencesArchivedEvent(correlationId, userId, pref.id));
    return updated;
  }

  async restore(userId: string, correlationId: string) {
    const pref = await prisma.userPreferences.findUnique({ where: { userId } });
    if (!pref) throw new NotFoundException('Preferences not found');

    const updated = await prisma.userPreferences.update({
      where: { userId },
      data: {
        status: 'ACTIVE',
        audits: { create: { action: 'RESTORED' } }
      }
    });

    this.eventEmitter.emit('preferences.restored', new PreferencesRestoredEvent(correlationId, userId, pref.id));
    return updated;
  }
}
`);

// 4. Module Registration
createFile('src/modules/preferences/preferences.module.ts', `
import { Module } from '@nestjs/common';
import { CreatePreferences } from './application/use-cases/create-preferences.use-case';
import { GetPreferences } from './application/use-cases/get-preferences.use-case';
import { InitializeDefaults } from './application/use-cases/initialize-defaults.use-case';
import { ManagePreferencesLifecycle } from './application/use-cases/manage-preferences-lifecycle.use-case';

@Module({
  providers: [
    CreatePreferences,
    GetPreferences,
    InitializeDefaults,
    ManagePreferencesLifecycle
  ],
})
export class PreferencesModule {}
`);

// Add to app.module.ts
let appModulePath = path.join(basePath, 'src', 'app.module.ts');
let appModuleContent = fs.readFileSync(appModulePath, 'utf8');
if (!appModuleContent.includes('PreferencesModule')) {
  appModuleContent = appModuleContent.replace(
    "import { MediaModule } from './modules/media/media.module';",
    "import { MediaModule } from './modules/media/media.module';\nimport { PreferencesModule } from './modules/preferences/preferences.module';"
  );
  appModuleContent = appModuleContent.replace(
    "MediaModule,",
    "MediaModule,\n    PreferencesModule,"
  );
  fs.writeFileSync(appModulePath, appModuleContent);
}

// 5. Documentation
createFile('docs/USER_PREFERENCES_DOMAIN.md', `
# User Preferences Domain Foundation (Sprint 03.4.1)

## Architecture Decision Record (ADR)
* **Status**: Accepted
* **Context**: We need to store user preferences (language, theme, notifications). These are often unstructured and constantly evolving based on feature flags and client updates.
* **Decision**: We will use a \`JSON\` column in PostgreSQL (\`user_preferences.preferences\`) instead of strictly relational columns. This prevents expensive schema migrations every time a new frontend feature requires a setting flag.

## Definition of Done (Sprint 03.4.1)
- [x] Domain model established (\`UserPreferences\`, \`PreferenceAudit\`).
- [x] Prisma mapped and correctly cascades on \`UserProfile\` deletion.
- [x] Use cases constructed (Create, Get, InitializeDefaults, Lifecycle).
- [x] Event schema broadcasted.
- [x] No API endpoints generated (per requirements).

## State Diagram
\`\`\`mermaid
stateDiagram-v2
    [*] --> ACTIVE : CreatePreferences
    ACTIVE --> ACTIVE : InitializeDefaults
    ACTIVE --> ARCHIVED : ArchivePreferences
    ARCHIVED --> ACTIVE : RestorePreferences
\`\`\`
`);

console.log('Successfully scaffolded the Preferences Domain Foundation.');
