const fs = require('fs');
const path = require('path');

const basePath = path.join(__dirname, 'services', 'user-service');

function createFile(filePath, content) {
  const fullPath = path.join(basePath, filePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content.trim() + '\n', 'utf8');
}

// 1. Base Configs
createFile('package.json', `
{
  "name": "user-service",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "build": "nest build",
    "start": "nest start"
  },
  "dependencies": {
    "@nestjs/common": "^10.0.0",
    "@nestjs/core": "^10.0.0",
    "@nestjs/platform-fastify": "^10.0.0",
    "@nestjs/swagger": "^7.0.0",
    "@prisma/client": "^5.0.0",
    "@nestjs/event-emitter": "^2.0.0",
    "class-transformer": "^0.5.1",
    "class-validator": "^0.14.0",
    "fastify": "^4.0.0",
    "reflect-metadata": "^0.1.13",
    "rxjs": "^7.8.1"
  },
  "devDependencies": {
    "@nestjs/cli": "^10.0.0",
    "@swc/cli": "^0.1.62",
    "@swc/core": "^1.3.64",
    "prisma": "^5.0.0",
    "typescript": "^5.1.3"
  }
}
`);

createFile('tsconfig.json', `
{
  "compilerOptions": {
    "module": "commonjs",
    "declaration": true,
    "removeComments": true,
    "emitDecoratorMetadata": true,
    "experimentalDecorators": true,
    "allowSyntheticDefaultImports": true,
    "target": "ES2021",
    "sourceMap": true,
    "outDir": "./dist",
    "baseUrl": "./",
    "incremental": true,
    "skipLibCheck": true,
    "strictNullChecks": true,
    "noImplicitAny": true,
    "strictBindCallApply": true,
    "forceConsistentCasingInFileNames": true,
    "noFallbackArgs": true
  }
}
`);

createFile('nest-cli.json', `
{
  "$schema": "https://json.schemastore.org/nest-cli",
  "collection": "@nestjs/schematics",
  "sourceRoot": "src",
  "compilerOptions": {
    "deleteOutDir": true
  }
}
`);

// 2. Prisma Schema
createFile('prisma/schema.prisma', `
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model UserProfile {
  id                String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  identityId        String    @unique @db.Uuid
  displayName       String?
  username          String?   @unique
  profileVisibility String    @default("PRIVATE")
  status            String    @default("ACTIVE") // PENDING_PROFILE, ACTIVE, ARCHIVED, DELETED
  createdAt         DateTime  @default(now()) @db.Timestamptz
  updatedAt         DateTime  @updatedAt @db.Timestamptz
  archivedAt        DateTime? @db.Timestamptz
  metadata          Json?
  version           Int       @default(1)

  audits            UserAudit[]

  @@map("user_profiles")
}

model UserAudit {
  id                String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  userProfileId     String    @db.Uuid
  action            String
  metadata          Json?
  createdAt         DateTime  @default(now()) @db.Timestamptz

  profile           UserProfile @relation(fields: [userProfileId], references: [id], onDelete: Cascade)

  @@index([userProfileId])
  @@map("user_audits")
}
`);

// 3. Domain Events
createFile('src/shared/events/domain-events.ts', `
export class UserCreatedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly identityId: string) {}
}

export class UserArchivedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string) {}
}

export class UserRestoredEvent {
  constructor(public readonly correlationId: string, public readonly userId: string) {}
}

export class IdentityRegisteredEvent {
  constructor(public readonly correlationId: string, public readonly identityId: string) {}
}

export class IdentityDeletedEvent {
  constructor(public readonly correlationId: string, public readonly identityId: string) {}
}
`);

// 4. DTOs
createFile('src/modules/users/presentation/dto/users.dto.ts', `
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateUserDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  identityId: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  displayName?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  username?: string;
}
`);

// 5. Use Cases
createFile('src/modules/users/application/use-cases/create-user.use-case.ts', `
import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UserCreatedEvent } from '../../../../shared/events/domain-events';
import { CreateUserDto } from '../../presentation/dto/users.dto';

const prisma = new PrismaClient();

@Injectable()
export class CreateUserDomain {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async execute(dto: CreateUserDto, correlationId: string) {
    const existing = await prisma.userProfile.findUnique({ where: { identityId: dto.identityId } });
    if (existing) {
      throw new ConflictException('User profile for this identity already exists.');
    }

    if (dto.username) {
      const existingUsername = await prisma.userProfile.findUnique({ where: { username: dto.username } });
      if (existingUsername) {
        throw new ConflictException('Username is already taken.');
      }
    }

    const user = await prisma.userProfile.create({
      data: {
        identityId: dto.identityId,
        displayName: dto.displayName,
        username: dto.username,
        status: 'ACTIVE',
        audits: {
          create: { action: 'CREATED' }
        }
      }
    });

    this.eventEmitter.emit('user.created', new UserCreatedEvent(correlationId, user.id, user.identityId));
    return user;
  }
}
`);

createFile('src/modules/users/application/use-cases/get-user.use-case.ts', `
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

@Injectable()
export class GetUser {
  async getById(id: string) {
    const user = await prisma.userProfile.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async getByIdentityId(identityId: string) {
    const user = await prisma.userProfile.findUnique({ where: { identityId } });
    if (!user) throw new NotFoundException('User not found for this identity');
    return user;
  }
}
`);

createFile('src/modules/users/application/use-cases/manage-lifecycle.use-case.ts', `
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UserArchivedEvent, UserRestoredEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class ManageUserLifecycle {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async archiveUser(id: string, correlationId: string) {
    const user = await prisma.userProfile.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    if (user.status === 'ARCHIVED') return user;

    const updated = await prisma.userProfile.update({
      where: { id },
      data: {
        status: 'ARCHIVED',
        archivedAt: new Date(),
        audits: {
          create: { action: 'ARCHIVED' }
        }
      }
    });

    this.eventEmitter.emit('user.archived', new UserArchivedEvent(correlationId, user.id));
    return updated;
  }

  async restoreUser(id: string, correlationId: string) {
    const user = await prisma.userProfile.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    if (user.status === 'ACTIVE') return user;
    if (user.status === 'DELETED') throw new BadRequestException('Cannot restore a hard-deleted user');

    const updated = await prisma.userProfile.update({
      where: { id },
      data: {
        status: 'ACTIVE',
        archivedAt: null,
        audits: {
          create: { action: 'RESTORED' }
        }
      }
    });

    this.eventEmitter.emit('user.restored', new UserRestoredEvent(correlationId, user.id));
    return updated;
  }
}
`);

createFile('src/modules/users/application/services/identity-event-handler.service.ts', `
import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { IdentityRegisteredEvent, IdentityDeletedEvent } from '../../../../shared/events/domain-events';
import { CreateUserDomain } from '../use-cases/create-user.use-case';
import { ManageUserLifecycle } from '../use-cases/manage-lifecycle.use-case';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

@Injectable()
export class IdentityEventHandlerService {
  private readonly logger = new Logger(IdentityEventHandlerService.name);

  constructor(
    private readonly createUserDomain: CreateUserDomain,
    private readonly manageLifecycle: ManageUserLifecycle
  ) {}

  @OnEvent('identity.registered', { async: true })
  async handleIdentityRegistered(event: IdentityRegisteredEvent) {
    try {
      this.logger.log(\`Received IdentityRegisteredEvent for \${event.identityId}\`);
      await this.createUserDomain.execute({ identityId: event.identityId }, event.correlationId);
    } catch (error) {
      if (error.status === 409) {
         this.logger.log(\`Profile already exists for \${event.identityId}\`);
      } else {
         this.logger.error(\`Failed to handle identity registration: \${error.message}\`);
      }
    }
  }

  @OnEvent('identity.deleted', { async: true })
  async handleIdentityDeleted(event: IdentityDeletedEvent) {
    try {
      this.logger.log(\`Received IdentityDeletedEvent for \${event.identityId}\`);
      const user = await prisma.userProfile.findUnique({ where: { identityId: event.identityId } });
      if (user) {
         await this.manageLifecycle.archiveUser(user.id, event.correlationId);
      }
    } catch (error) {
      this.logger.error(\`Failed to handle identity deletion: \${error.message}\`);
    }
  }
}
`);


// 6. Controllers
createFile('src/modules/users/presentation/users.controller.ts', `
import { Controller, Post, Body, Headers, Get, Param, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import * as crypto from 'crypto';

import { CreateUserDto } from './dto/users.dto';
import { CreateUserDomain } from '../application/use-cases/create-user.use-case';
import { GetUser } from '../application/use-cases/get-user.use-case';
import { ManageUserLifecycle } from '../application/use-cases/manage-lifecycle.use-case';

@ApiTags('User Domain Foundation')
@Controller('users')
export class UsersController {
  constructor(
    private readonly createUserDomain: CreateUserDomain,
    private readonly getUser: GetUser,
    private readonly manageLifecycle: ManageUserLifecycle
  ) {}

  @Get(':id')
  @ApiOperation({ summary: 'Get User by ID' })
  async getById(@Param('id') id: string) {
    return this.getUser.getById(id);
  }

  @Get('by-identity/:identityId')
  @ApiOperation({ summary: 'Get User by Identity ID' })
  async getByIdentityId(@Param('identityId') identityId: string) {
    return this.getUser.getByIdentityId(identityId);
  }

  @Post()
  @ApiOperation({ summary: 'Create User Profile Foundation' })
  async createUser(@Body() dto: CreateUserDto, @Headers('x-correlation-id') correlationId?: string) {
    return this.createUserDomain.execute(dto, correlationId || crypto.randomUUID());
  }

  @Post(':id/archive')
  @HttpCode(200)
  @ApiOperation({ summary: 'Soft archive a user profile' })
  async archiveUser(@Param('id') id: string, @Headers('x-correlation-id') correlationId?: string) {
    return this.manageLifecycle.archiveUser(id, correlationId || crypto.randomUUID());
  }

  @Post(':id/restore')
  @HttpCode(200)
  @ApiOperation({ summary: 'Restore an archived user profile' })
  async restoreUser(@Param('id') id: string, @Headers('x-correlation-id') correlationId?: string) {
    return this.manageLifecycle.restoreUser(id, correlationId || crypto.randomUUID());
  }
}
`);

// 7. Module Registration
createFile('src/modules/users/users.module.ts', `
import { Module } from '@nestjs/common';
import { UsersController } from './presentation/users.controller';
import { CreateUserDomain } from './application/use-cases/create-user.use-case';
import { GetUser } from './application/use-cases/get-user.use-case';
import { ManageUserLifecycle } from './application/use-cases/manage-lifecycle.use-case';
import { IdentityEventHandlerService } from './application/services/identity-event-handler.service';

@Module({
  controllers: [UsersController],
  providers: [
    CreateUserDomain, 
    GetUser, 
    ManageUserLifecycle, 
    IdentityEventHandlerService
  ],
})
export class UsersModule {}
`);

createFile('src/app.module.ts', `
import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { UsersModule } from './modules/users/users.module';

@Module({
  imports: [
    EventEmitterModule.forRoot(),
    UsersModule,
  ],
})
export class AppModule {}
`);

createFile('src/main.ts', `
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter()
  );

  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));

  const config = new DocumentBuilder()
    .setTitle('User Service API')
    .setDescription('Enterprise User Platform (Sprint 03.1)')
    .setVersion('1.0')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(3001, '0.0.0.0');
  console.log('User Service is running on http://localhost:3001');
}
bootstrap();
`);

console.log('Successfully scaffolded the User Domain Foundation (Sprint 03.1).');
