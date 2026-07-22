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

const profileFields = `
  firstName         String?
  lastName          String?
  middleName        String?
  preferredName     String?
  bio               String?
  headline          String?
  dateOfBirth       DateTime? @db.Date
  gender            String?
  languageRef       String?
  timezoneRef       String?
  websiteUrl        String?
  completionScore   Int       @default(0)
`;

if (!prismaContent.includes("firstName")) {
  prismaContent = prismaContent.replace(
    '  createdAt         DateTime  @default(now()) @db.Timestamptz',
    profileFields.trim() + '\n  createdAt         DateTime  @default(now()) @db.Timestamptz'
  );
  prismaContent = prismaContent.replace(
    '// PENDING_PROFILE, ACTIVE, ARCHIVED, DELETED',
    '// DRAFT, INCOMPLETE, ACTIVE, RESTRICTED, ARCHIVED'
  );
  fs.writeFileSync(prismaPath, prismaContent);
}

// 2. Events definition update
const eventsPath = path.join(basePath, 'src', 'shared', 'events', 'domain-events.ts');
let eventsContent = fs.readFileSync(eventsPath, 'utf8');
const profileEvents = `
export class ProfileUpdatedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly fieldsChanged: string[]) {}
}
export class ProfileCompletionChangedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly oldScore: number, public readonly newScore: number) {}
}
`;
if (!eventsContent.includes("ProfileUpdatedEvent")) {
  fs.writeFileSync(eventsPath, eventsContent + "\n" + profileEvents);
}

// 3. DTOs
createFile('src/modules/profile/presentation/dto/profile.dto.ts', `
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsDateString, IsUrl } from 'class-validator';

export class UpdateProfileDto {
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  firstName?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  lastName?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  middleName?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  preferredName?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  displayName?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  bio?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  headline?: string;

  @ApiProperty({ required: false })
  @IsDateString()
  @IsOptional()
  dateOfBirth?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  gender?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  languageRef?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  timezoneRef?: string;

  @ApiProperty({ required: false })
  @IsUrl()
  @IsOptional()
  websiteUrl?: string;
}
`);

// 4. Use Cases
createFile('src/modules/profile/application/use-cases/update-profile.use-case.ts', `
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ProfileUpdatedEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class UpdateProfile {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async execute(userId: string, updates: any, correlationId: string) {
    const existing = await prisma.userProfile.findUnique({ where: { id: userId } });
    if (!existing) throw new NotFoundException('Profile not found');

    const updated = await prisma.userProfile.update({
      where: { id: userId },
      data: {
        ...updates,
        audits: {
          create: { action: 'PROFILE_UPDATED' }
        }
      }
    });

    this.eventEmitter.emit('profile.updated', new ProfileUpdatedEvent(correlationId, userId, Object.keys(updates)));
    return updated;
  }
}
`);

createFile('src/modules/profile/application/use-cases/get-profile.use-case.ts', `
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

@Injectable()
export class GetProfile {
  async execute(userId: string) {
    const profile = await prisma.userProfile.findUnique({ where: { id: userId } });
    if (!profile) throw new NotFoundException('Profile not found');
    return profile;
  }
}
`);

createFile('src/modules/profile/application/use-cases/calculate-completion.use-case.ts', `
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ProfileCompletionChangedEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class CalculateProfileCompletion {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async execute(userId: string, correlationId: string) {
    const profile = await prisma.userProfile.findUnique({ where: { id: userId } });
    if (!profile) throw new NotFoundException('Profile not found');

    let score = 0;
    const requiredFields = ['firstName', 'lastName', 'bio', 'dateOfBirth', 'languageRef'];
    const totalFields = requiredFields.length;
    
    let filled = 0;
    requiredFields.forEach(field => {
      if ((profile as any)[field]) filled++;
    });

    score = Math.floor((filled / totalFields) * 100);

    if (score !== profile.completionScore) {
      const updated = await prisma.userProfile.update({
        where: { id: userId },
        data: { 
          completionScore: score,
          status: score === 100 ? 'ACTIVE' : (score > 0 ? 'INCOMPLETE' : 'DRAFT')
        }
      });
      this.eventEmitter.emit('profile.completion_changed', new ProfileCompletionChangedEvent(correlationId, userId, profile.completionScore, score));
      return updated;
    }
    
    return profile;
  }
}
`);

createFile('src/modules/profile/application/use-cases/manage-profile-lifecycle.use-case.ts', `
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UserArchivedEvent, UserRestoredEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class ManageProfileLifecycle {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async archive(userId: string, correlationId: string) {
    const profile = await prisma.userProfile.findUnique({ where: { id: userId } });
    if (!profile) throw new NotFoundException('Profile not found');

    const updated = await prisma.userProfile.update({
      where: { id: userId },
      data: {
        status: 'ARCHIVED',
        archivedAt: new Date(),
        audits: {
          create: { action: 'PROFILE_ARCHIVED' }
        }
      }
    });

    this.eventEmitter.emit('profile.archived', new UserArchivedEvent(correlationId, userId));
    return updated;
  }

  async restore(userId: string, correlationId: string) {
    const profile = await prisma.userProfile.findUnique({ where: { id: userId } });
    if (!profile) throw new NotFoundException('Profile not found');

    const updated = await prisma.userProfile.update({
      where: { id: userId },
      data: {
        status: 'INCOMPLETE', // Revert to incomplete so they can trigger recalculation
        archivedAt: null,
        audits: {
          create: { action: 'PROFILE_RESTORED' }
        }
      }
    });

    this.eventEmitter.emit('profile.restored', new UserRestoredEvent(correlationId, userId));
    return updated;
  }
}
`);

// 5. Controller
createFile('src/modules/profile/presentation/profile.controller.ts', `
import { Controller, Post, Body, Headers, Get, Param, Patch, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import * as crypto from 'crypto';

import { UpdateProfileDto } from './dto/profile.dto';
import { GetProfile } from '../application/use-cases/get-profile.use-case';
import { UpdateProfile } from '../application/use-cases/update-profile.use-case';
import { CalculateProfileCompletion } from '../application/use-cases/calculate-completion.use-case';
import { ManageProfileLifecycle } from '../application/use-cases/manage-profile-lifecycle.use-case';

@ApiTags('User Profile')
@Controller('profiles')
export class ProfileController {
  constructor(
    private readonly getProfile: GetProfile,
    private readonly updateProfile: UpdateProfile,
    private readonly calculateCompletion: CalculateProfileCompletion,
    private readonly manageLifecycle: ManageProfileLifecycle
  ) {}

  @Get(':userId')
  @ApiOperation({ summary: 'Get profile' })
  async get(@Param('userId') userId: string) {
    return this.getProfile.execute(userId);
  }

  @Patch(':userId')
  @ApiOperation({ summary: 'Update profile' })
  async update(@Param('userId') userId: string, @Body() dto: UpdateProfileDto, @Headers('x-correlation-id') correlationId?: string) {
    return this.updateProfile.execute(userId, dto, correlationId || crypto.randomUUID());
  }

  @Get(':userId/completion')
  @ApiOperation({ summary: 'Calculate and fetch profile completion score' })
  async completion(@Param('userId') userId: string, @Headers('x-correlation-id') correlationId?: string) {
    return this.calculateCompletion.execute(userId, correlationId || crypto.randomUUID());
  }

  @Post(':userId/archive')
  @HttpCode(200)
  @ApiOperation({ summary: 'Soft archive profile' })
  async archive(@Param('userId') userId: string, @Headers('x-correlation-id') correlationId?: string) {
    return this.manageLifecycle.archive(userId, correlationId || crypto.randomUUID());
  }

  @Post(':userId/restore')
  @HttpCode(200)
  @ApiOperation({ summary: 'Restore profile' })
  async restore(@Param('userId') userId: string, @Headers('x-correlation-id') correlationId?: string) {
    return this.manageLifecycle.restore(userId, correlationId || crypto.randomUUID());
  }
}
`);


// 6. Module Registration
createFile('src/modules/profile/profile.module.ts', `
import { Module } from '@nestjs/common';
import { ProfileController } from './presentation/profile.controller';
import { GetProfile } from './application/use-cases/get-profile.use-case';
import { UpdateProfile } from './application/use-cases/update-profile.use-case';
import { CalculateProfileCompletion } from './application/use-cases/calculate-completion.use-case';
import { ManageProfileLifecycle } from './application/use-cases/manage-profile-lifecycle.use-case';

@Module({
  controllers: [ProfileController],
  providers: [
    GetProfile,
    UpdateProfile,
    CalculateProfileCompletion,
    ManageProfileLifecycle
  ],
})
export class ProfileModule {}
`);

// Add to app.module.ts
let appModulePath = path.join(basePath, 'src', 'app.module.ts');
let appModuleContent = fs.readFileSync(appModulePath, 'utf8');
if (!appModuleContent.includes('ProfileModule')) {
  appModuleContent = appModuleContent.replace(
    "import { UsersModule } from './modules/users/users.module';",
    "import { UsersModule } from './modules/users/users.module';\nimport { ProfileModule } from './modules/profile/profile.module';"
  );
  appModuleContent = appModuleContent.replace(
    "UsersModule,",
    "UsersModule,\n    ProfileModule,"
  );
  fs.writeFileSync(appModulePath, appModuleContent);
}

// 7. Docs
createFile('docs/USER_PROFILE_DOMAIN.md', `
# User Profile Domain (Sprint 03.2)

## Overview
The User Profile Domain sits natively inside the User Platform. It extends the foundation by storing detailed demographic and personalization data without commingling with the Identity authentication contexts.

## Business Rules & Automation
1. **Dynamic Completion**: The \`/profiles/{userId}/completion\` endpoint programmatically calculates how many required fields (e.g. \`firstName\`, \`bio\`) are populated.
2. **State Machine**: The \`status\` property automatically flows through \`DRAFT\` -> \`INCOMPLETE\` -> \`ACTIVE\` as the completion score climbs from 0 -> 99 -> 100.
3. **Auditing**: Every update via \`UpdateProfile\` natively spawns a \`UserAudit\` record tracking the delta/timestamp for SOC reporting.

## Security (PII Abstraction)
We intentionally isolated \`DateOfBirth\`, \`Gender\`, and \`LanguageRef\` into the User platform. This protects PII from being compromised if the Identity Platform boundary (holding hashes/tokens) is ever targeted. The API layer provides specific DTO validation using \`@IsDateString()\` to prevent injection of malicious schema.
`);

console.log('Successfully scaffolded the User Profile Domain.');
