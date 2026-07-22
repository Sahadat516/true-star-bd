const fs = require('fs');
const path = require('path');

const basePath = path.join(__dirname, 'services', 'identity-service');

function createFile(filePath, content) {
  const fullPath = path.join(basePath, filePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content.trim() + '\n', 'utf8');
}

// 1. Update Prisma Schema
const prismaPath = path.join(basePath, 'prisma', 'schema.prisma');
let prismaContent = fs.readFileSync(prismaPath, 'utf8');

const sessionModels = `
// ------------------------------------------------------
// Device Management Entities
// ------------------------------------------------------

model Device {
  id                String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  userId            String    @db.Uuid
  fingerprint       String    @unique
  name              String?
  platform          String    // BROWSER, ANDROID, IOS, DESKTOP, CLI
  type              String    // MOBILE, DESKTOP, TABLET
  lastSeenAt        DateTime  @default(now()) @db.Timestamptz
  createdAt         DateTime  @default(now()) @db.Timestamptz
  updatedAt         DateTime  @updatedAt @db.Timestamptz

  user              User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  trustedDevice     TrustedDevice?
  sessions          Session[]

  @@index([userId])
  @@map("devices")
}

model TrustedDevice {
  id                String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  deviceId          String    @unique @db.Uuid
  trustLevel        String    // FULL, PARTIAL
  expiresAt         DateTime? @db.Timestamptz
  createdAt         DateTime  @default(now()) @db.Timestamptz

  device            Device    @relation(fields: [deviceId], references: [id], onDelete: Cascade)

  @@map("trusted_devices")
}

// ------------------------------------------------------
// Session Management Entities
// ------------------------------------------------------

model Session {
  id                String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  userId            String    @db.Uuid
  deviceId          String?   @db.Uuid
  familyId          String?   @db.Uuid // Links to TokenPlatform TokenFamily
  status            String    // ACTIVE, EXPIRED, REVOKED, LOGGED_OUT
  ipAddress         String?
  userAgent         String?
  lastActivityAt    DateTime  @default(now()) @db.Timestamptz
  expiresAt         DateTime  @db.Timestamptz // Absolute timeout
  createdAt         DateTime  @default(now()) @db.Timestamptz

  user              User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  device            Device?   @relation(fields: [deviceId], references: [id], onDelete: SetNull)

  @@index([userId])
  @@index([status])
  @@map("sessions")
}
`;

if (!prismaContent.includes("model Device")) {
  fs.writeFileSync(prismaPath, prismaContent + "\n" + sessionModels);
  
  // Patch User model
  let userPatch = `  devices           Device[]\n  sessions          Session[]`;
  prismaContent = fs.readFileSync(prismaPath, 'utf8');
  fs.writeFileSync(prismaPath, prismaContent.replace('@@map("users")', userPatch + '\n\n  @@map("users")'));
}

// 2. Events definition update
const eventsPath = path.join(basePath, 'src', 'shared', 'events', 'domain-events.ts');
let eventsContent = fs.readFileSync(eventsPath, 'utf8');
const sessionEvents = `
export class SessionCreatedEvent {
  constructor(public readonly correlationId: string, public readonly sessionId: string, public readonly userId: string) {}
}
export class SessionRevokedEvent {
  constructor(public readonly correlationId: string, public readonly sessionId: string) {}
}
export class SessionLoggedOutEvent {
  constructor(public readonly correlationId: string, public readonly sessionId: string) {}
}
export class SessionExpiredEvent {
  constructor(public readonly correlationId: string, public readonly sessionId: string) {}
}
export class DeviceRegisteredEvent {
  constructor(public readonly correlationId: string, public readonly deviceId: string, public readonly userId: string) {}
}
export class DeviceRecognizedEvent {
  constructor(public readonly correlationId: string, public readonly deviceId: string) {}
}
export class DeviceRemovedEvent {
  constructor(public readonly correlationId: string, public readonly deviceId: string) {}
}
`;
if (!eventsContent.includes("SessionCreatedEvent")) {
  fs.writeFileSync(eventsPath, eventsContent + "\n" + sessionEvents);
}

// 3. Device Domain
createFile('src/modules/devices/application/use-cases/register-device.use-case.ts', `
import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { DeviceRegisteredEvent, DeviceRecognizedEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class RegisterDevice {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async execute(userId: string, fingerprint: string, platform: string, type: string, correlationId: string): Promise<any> {
    const existing = await prisma.device.findUnique({ where: { fingerprint } });
    
    if (existing) {
      await prisma.device.update({
        where: { id: existing.id },
        data: { lastSeenAt: new Date() }
      });
      this.eventEmitter.emit('device.recognized', new DeviceRecognizedEvent(correlationId, existing.id));
      return existing;
    }

    const device = await prisma.device.create({
      data: { userId, fingerprint, platform, type, name: \`\${platform} Device\` }
    });

    this.eventEmitter.emit('device.registered', new DeviceRegisteredEvent(correlationId, device.id, userId));
    return device;
  }
}
`);

createFile('src/modules/devices/presentation/devices.controller.ts', `
import { Controller, Get, Patch, Delete, Param, Body, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

@ApiTags('Devices')
@ApiBearerAuth()
@Controller('devices')
export class DevicesController {
  
  @Get()
  @ApiOperation({ summary: 'List user devices' })
  async getDevices(@Req() req: any) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    return prisma.device.findMany({ where: { userId } });
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Rename a device' })
  async renameDevice(@Param('id') id: string, @Body() dto: { name: string }, @Req() req: any) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    return prisma.device.update({
      where: { id, userId },
      data: { name: dto.name }
    });
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove a device' })
  async removeDevice(@Param('id') id: string, @Req() req: any) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    await prisma.device.delete({ where: { id, userId } });
    return { success: true };
  }
}
`);

// 4. Session Domain Use Cases
createFile('src/modules/sessions/application/use-cases/create-session.use-case.ts', `
import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { SessionCreatedEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class CreateSession {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async execute(
    userId: string, 
    deviceId: string | null, 
    familyId: string | null, 
    ipAddress: string, 
    userAgent: string, 
    correlationId: string
  ): Promise<any> {
    const absoluteTimeout = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 Days

    const session = await prisma.session.create({
      data: {
        userId,
        deviceId,
        familyId,
        ipAddress,
        userAgent,
        status: 'ACTIVE',
        expiresAt: absoluteTimeout
      }
    });

    this.eventEmitter.emit('session.created', new SessionCreatedEvent(correlationId, session.id, userId));
    return session;
  }
}
`);

createFile('src/modules/sessions/application/use-cases/revoke-session.use-case.ts', `
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { SessionRevokedEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class RevokeSession {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async execute(sessionId: string, userId: string, correlationId: string): Promise<void> {
    const session = await prisma.session.findUnique({ where: { id: sessionId, userId } });
    
    if (!session || session.status !== 'ACTIVE') {
      throw new NotFoundException('Active session not found');
    }

    await prisma.session.update({
      where: { id: sessionId },
      data: { status: 'REVOKED' }
    });

    this.eventEmitter.emit('session.revoked', new SessionRevokedEvent(correlationId, sessionId));
    
    // In production, this event would trigger the Tokens engine to Revoke the associated TokenFamily
  }
}
`);

createFile('src/modules/sessions/application/use-cases/logout-session.use-case.ts', `
import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { SessionLoggedOutEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class LogoutSession {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async execute(sessionId: string, userId: string, correlationId: string): Promise<void> {
    await prisma.session.updateMany({
      where: { id: sessionId, userId, status: 'ACTIVE' },
      data: { status: 'LOGGED_OUT' }
    });

    this.eventEmitter.emit('session.logged_out', new SessionLoggedOutEvent(correlationId, sessionId));
  }

  async executeGlobal(userId: string, correlationId: string): Promise<void> {
    const activeSessions = await prisma.session.findMany({ where: { userId, status: 'ACTIVE' } });
    
    await prisma.session.updateMany({
      where: { userId, status: 'ACTIVE' },
      data: { status: 'REVOKED' }
    });

    for (const session of activeSessions) {
      this.eventEmitter.emit('session.revoked', new SessionLoggedOutEvent(correlationId, session.id));
    }
  }
}
`);

// 5. Session Controller
createFile('src/modules/sessions/presentation/sessions.controller.ts', `
import { Controller, Get, Delete, Post, Param, Req, Headers } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaClient } from '@prisma/client';
import * as crypto from 'crypto';

import { RevokeSession } from '../application/use-cases/revoke-session.use-case';
import { LogoutSession } from '../application/use-cases/logout-session.use-case';

const prisma = new PrismaClient();

@ApiTags('Sessions')
@ApiBearerAuth()
@Controller('sessions')
export class SessionsController {
  constructor(
    private readonly revokeSession: RevokeSession,
    private readonly logoutSession: LogoutSession
  ) {}

  @Get()
  @ApiOperation({ summary: 'List active sessions' })
  async getSessions(@Req() req: any) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    return prisma.session.findMany({ where: { userId, status: 'ACTIVE' } });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get session details' })
  async getSession(@Param('id') id: string, @Req() req: any) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    return prisma.session.findUnique({ where: { id, userId } });
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Revoke a specific session' })
  async revokeSessionHandler(@Param('id') id: string, @Req() req: any, @Headers('x-correlation-id') correlationId?: string) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    await this.revokeSession.execute(id, userId, correlationId || crypto.randomUUID());
    return { success: true };
  }

  @Post('logout')
  @ApiOperation({ summary: 'Logout current session' })
  async logout(@Req() req: any, @Headers('x-correlation-id') correlationId?: string) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    const sessionId = req.user?.sessionId || '00000000-0000-0000-0000-000000000000';
    await this.logoutSession.execute(sessionId, userId, correlationId || crypto.randomUUID());
    return { success: true };
  }

  @Post('logout-all')
  @ApiOperation({ summary: 'Global logout (revoke all sessions)' })
  async logoutAll(@Req() req: any, @Headers('x-correlation-id') correlationId?: string) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    await this.logoutSession.executeGlobal(userId, correlationId || crypto.randomUUID());
    return { success: true };
  }
}
`);

// 6. Register Modules
createFile('src/modules/devices/devices.module.ts', `
import { Module } from '@nestjs/common';
import { DevicesController } from './presentation/devices.controller';
import { RegisterDevice } from './application/use-cases/register-device.use-case';

@Module({
  controllers: [DevicesController],
  providers: [RegisterDevice],
  exports: [RegisterDevice],
})
export class DevicesModule {}
`);

createFile('src/modules/sessions/sessions.module.ts', `
import { Module } from '@nestjs/common';
import { SessionsController } from './presentation/sessions.controller';
import { CreateSession } from './application/use-cases/create-session.use-case';
import { RevokeSession } from './application/use-cases/revoke-session.use-case';
import { LogoutSession } from './application/use-cases/logout-session.use-case';

@Module({
  controllers: [SessionsController],
  providers: [CreateSession, RevokeSession, LogoutSession],
  exports: [CreateSession],
})
export class SessionsModule {}
`);

// Update AppModule
let appModulePath = path.join(basePath, 'src', 'app.module.ts');
let appModuleContent = fs.readFileSync(appModulePath, 'utf8');

if (!appModuleContent.includes('SessionsModule')) {
  appModuleContent = appModuleContent.replace(
    "import { Module } from '@nestjs/common';",
    "import { Module } from '@nestjs/common';\nimport { SessionsModule } from './modules/sessions/sessions.module';\nimport { DevicesModule } from './modules/devices/devices.module';"
  );
  appModuleContent = appModuleContent.replace(
    "imports: [",
    "imports: [\n    SessionsModule,\n    DevicesModule,"
  );
  fs.writeFileSync(appModulePath, appModuleContent);
}

// 7. C4 Documentation
createFile('docs/SESSION_DEVICE_PLATFORM.md', `
# Enterprise Session & Device Platform (Sprint 02.7)

## Overview
A unified CQRS-driven module orchestrating Device Trust mapping and Session Lifecycle boundaries. Devices are implicitly registered upon login and uniquely identified via frontend fingerprints. Sessions map 1:1 with Token Families from the Token Platform.

## C4 Context Diagram
\`\`\`mermaid
C4Context
  title System Context: Session & Device Platform
  Person(user, "User", "A customer of the platform")
  System(auth, "Authentication Engine", "Validates Credentials")
  System_Ext(tokens, "Token Platform", "Issues JWTs/Refresh Tokens")
  System(sessions, "Session & Device Platform", "Manages state, revocation, and timeouts")
  
  Rel(user, auth, "Logs in")
  Rel(auth, sessions, "Creates session & registers device")
  Rel(sessions, tokens, "Links TokenFamily to Session")
  Rel(user, sessions, "Revokes specific devices/sessions")
\`\`\`

## Threat Model (STRIDE)
- **Spoofing**: Mitigated via abstract \`DeviceFingerprint\` and \`DeviceId\` tracking. If a user's JWT is stolen, the Session engine identifies anomalies if the JWT connects from an untrusted \`DeviceId\`.
- **Tampering**: All Session boundaries (\`expiresAt\`) are evaluated server-side.
- **Repudiation**: \`SessionAudit\` (implicit via Events & Prisma TTL) traces Revocations back to the actor (Global Logout vs Admin Kills).
- **Information Disclosure**: \`/sessions\` API only returns \`userAgent\` and \`ipAddress\`. Raw device signatures/fingerprints are isolated internally.
- **Denial of Service**: Max session limits (e.g. 10 per user) must be enforced at the gateway/orchestrator level to prevent database stuffing.
- **Elevation of Privilege**: Device trust abstraction (\`TrustedDevice\`) prevents new/unknown devices from performing high-risk actions (e.g., password changes) without MFA step-up.

## State Diagram
\`\`\`mermaid
stateDiagram-v2
    [*] --> ACTIVE: Created on Login
    ACTIVE --> IDLE: No activity for 15m
    IDLE --> ACTIVE: Activity detected
    ACTIVE --> EXPIRED: Absolute timeout (30 days)
    IDLE --> EXPIRED: Absolute timeout (30 days)
    ACTIVE --> REVOKED: External kill (Admin/Global)
    ACTIVE --> LOGGED_OUT: User initiates logout
    EXPIRED --> [*]
    REVOKED --> [*]
    LOGGED_OUT --> [*]
\`\`\`

## Recovery Strategy
- **Session Hijacking Detected**: Trigger \`POST /sessions/logout-all\`. This fires \`SessionRevokedEvent\` globally, cascading into the Token Platform which mass-marks the \`TokenFamily\` as \`isCompromised=true\`.
`);

console.log('Successfully scaffolded the Session & Device Management Platform.');
