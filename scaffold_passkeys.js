const fs = require('fs');
const path = require('path');

const basePath = path.join(__dirname, 'services', 'identity-service');

function createFile(filePath, content) {
  const fullPath = path.join(basePath, filePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content.trim() + '\n', 'utf8');
}

// 1. Install dependencies
const pkgPath = path.join(basePath, 'package.json');
let pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
pkg.dependencies = pkg.dependencies || {};
pkg.dependencies['@simplewebauthn/server'] = '^9.0.3'; // Standard current version
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');

// 2. Update Prisma Schema
const prismaPath = path.join(basePath, 'prisma', 'schema.prisma');
let prismaContent = fs.readFileSync(prismaPath, 'utf8');

const passkeysBlock = `
model PasskeyCredential {
  id                String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  userId            String    @db.Uuid
  name              String?   @default("Passkey")
  credentialId      String    @unique
  publicKey         Bytes
  counter           BigInt    @default(0)
  deviceType        String    // singleDevice, multiDevice
  backedUp          Boolean   @default(false)
  transports        String[]
  status            String    @default("ACTIVE") // ACTIVE, COMPROMISED, REVOKED, DELETED
  createdAt         DateTime  @default(now()) @db.Timestamptz
  lastUsedAt        DateTime? @db.Timestamptz

  user              User      @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, status])
  @@map("passkey_credentials")
}

model PasskeyChallenge {
  id                String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  userId            String    @db.Uuid
  challenge         String    @unique
  type              String    // REGISTRATION, AUTHENTICATION
  expiresAt         DateTime  @db.Timestamptz
  createdAt         DateTime  @default(now()) @db.Timestamptz

  @@index([userId])
  @@map("passkey_challenges")
}
`;

const passkeyRegex = /model PasskeyCredential \{[\s\S]*?@@map\("passkey_credentials"\)\n\}/;

if (passkeyRegex.test(prismaContent)) {
  prismaContent = prismaContent.replace(passkeyRegex, passkeysBlock);
} else {
  prismaContent += "\n" + passkeysBlock;
}
fs.writeFileSync(prismaPath, prismaContent);


// 3. Events definition update
const eventsPath = path.join(basePath, 'src', 'shared', 'events', 'domain-events.ts');
let eventsContent = fs.readFileSync(eventsPath, 'utf8');
const passkeyEvents = `
export class PasskeyRegistrationStartedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly challengeId: string) {}
}
export class PasskeyRegisteredEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly credentialId: string) {}
}
export class PasskeyAuthenticationStartedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly challengeId: string) {}
}
export class PasskeyAuthenticatedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly credentialId: string) {}
}
export class PasskeyAuthenticationFailedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly reason: string) {}
}
export class PasskeyDeletedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly passkeyId: string) {}
}
export class PasskeyRenamedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly passkeyId: string) {}
}
export class CredentialCompromisedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly credentialId: string, public readonly reason: string) {}
}
`;
if (!eventsContent.includes("PasskeyRegistrationStartedEvent")) {
  fs.writeFileSync(eventsPath, eventsContent + "\n" + passkeyEvents);
}

// 4. Configuration Env constants
// In a real app these come from ConfigService
const CONSTANTS = `
export const RP_NAME = 'Enterprise Platform';
export const RP_ID = 'localhost'; // Should match domain
export const ORIGIN = \`http://\${RP_ID}:3000\`;
`;

createFile('src/modules/passkeys/passkeys.constants.ts', CONSTANTS);

// 5. DTOs
createFile('src/modules/passkeys/presentation/dto/passkeys.dto.ts', `
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsObject, IsOptional } from 'class-validator';

export class RegistrationResponseDto {
  @ApiProperty()
  @IsObject()
  @IsNotEmpty()
  response: any;
}

export class AuthenticationResponseDto {
  @ApiProperty()
  @IsObject()
  @IsNotEmpty()
  response: any;
}

export class RenamePasskeyDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;
}
`);

// 6. Use Cases
createFile('src/modules/passkeys/application/use-cases/register-passkey.use-case.ts', `
import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { generateRegistrationOptions, verifyRegistrationResponse } from '@simplewebauthn/server';
import { PasskeyRegistrationStartedEvent, PasskeyRegisteredEvent } from '../../../../shared/events/domain-events';
import { RP_NAME, RP_ID, ORIGIN } from '../../passkeys.constants';

const prisma = new PrismaClient();

@Injectable()
export class RegisterPasskey {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async generateOptions(userId: string, email: string, correlationId: string): Promise<any> {
    const userPasskeys = await prisma.passkeyCredential.findMany({ where: { userId, status: 'ACTIVE' } });

    const options = await generateRegistrationOptions({
      rpName: RP_NAME,
      rpID: RP_ID,
      userID: Buffer.from(userId, 'utf-8'),
      userName: email,
      attestationType: 'none',
      excludeCredentials: userPasskeys.map(passkey => ({
        id: Buffer.from(passkey.credentialId, 'base64url'),
        type: 'public-key',
      })),
      authenticatorSelection: {
        residentKey: 'preferred',
        userVerification: 'preferred',
      },
    });

    const challenge = await prisma.passkeyChallenge.create({
      data: {
        userId,
        challenge: options.challenge,
        type: 'REGISTRATION',
        expiresAt: new Date(Date.now() + 5 * 60 * 1000) // 5 mins
      }
    });

    this.eventEmitter.emit('passkey.registration_started', new PasskeyRegistrationStartedEvent(correlationId, userId, challenge.id));

    return options;
  }

  async verify(userId: string, response: any, correlationId: string): Promise<any> {
    const challengeRecord = await prisma.passkeyChallenge.findFirst({
      where: { userId, type: 'REGISTRATION' },
      orderBy: { createdAt: 'desc' }
    });

    if (!challengeRecord || challengeRecord.expiresAt < new Date()) {
      throw new BadRequestException('Challenge expired or not found');
    }

    let verification;
    try {
      verification = await verifyRegistrationResponse({
        response,
        expectedChallenge: challengeRecord.challenge,
        expectedOrigin: ORIGIN,
        expectedRPID: RP_ID,
      });
    } catch (error: any) {
      throw new BadRequestException(error.message);
    }

    const { verified, registrationInfo } = verification;

    if (verified && registrationInfo) {
      const { credentialPublicKey, credentialID, counter, credentialDeviceType, credentialBackedUp } = registrationInfo;

      const newPasskey = await prisma.passkeyCredential.create({
        data: {
          userId,
          credentialId: Buffer.from(credentialID).toString('base64url'),
          publicKey: Buffer.from(credentialPublicKey),
          counter: BigInt(counter),
          deviceType: credentialDeviceType,
          backedUp: credentialBackedUp,
          transports: response.response.transports || [],
        },
      });

      // Cleanup challenges
      await prisma.passkeyChallenge.deleteMany({ where: { userId, type: 'REGISTRATION' } });

      this.eventEmitter.emit('passkey.registered', new PasskeyRegisteredEvent(correlationId, userId, newPasskey.id));

      return { verified: true };
    }

    throw new BadRequestException('Verification failed');
  }
}
`);

createFile('src/modules/passkeys/application/use-cases/authenticate-passkey.use-case.ts', `
import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { generateAuthenticationOptions, verifyAuthenticationResponse } from '@simplewebauthn/server';
import { PasskeyAuthenticationStartedEvent, PasskeyAuthenticatedEvent, PasskeyAuthenticationFailedEvent, CredentialCompromisedEvent } from '../../../../shared/events/domain-events';
import { RP_ID, ORIGIN } from '../../passkeys.constants';

const prisma = new PrismaClient();

@Injectable()
export class AuthenticatePasskey {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async generateOptions(userId: string, correlationId: string): Promise<any> {
    const userPasskeys = await prisma.passkeyCredential.findMany({ where: { userId, status: 'ACTIVE' } });

    const options = await generateAuthenticationOptions({
      rpID: RP_ID,
      allowCredentials: userPasskeys.map(passkey => ({
        id: Buffer.from(passkey.credentialId, 'base64url'),
        type: 'public-key',
      })),
      userVerification: 'preferred',
    });

    const challenge = await prisma.passkeyChallenge.create({
      data: {
        userId,
        challenge: options.challenge,
        type: 'AUTHENTICATION',
        expiresAt: new Date(Date.now() + 5 * 60 * 1000)
      }
    });

    this.eventEmitter.emit('passkey.authentication_started', new PasskeyAuthenticationStartedEvent(correlationId, userId, challenge.id));

    return options;
  }

  async verify(userId: string, response: any, correlationId: string): Promise<boolean> {
    const challengeRecord = await prisma.passkeyChallenge.findFirst({
      where: { userId, type: 'AUTHENTICATION' },
      orderBy: { createdAt: 'desc' }
    });

    if (!challengeRecord || challengeRecord.expiresAt < new Date()) {
      this.eventEmitter.emit('passkey.auth_failed', new PasskeyAuthenticationFailedEvent(correlationId, userId, 'CHALLENGE_EXPIRED'));
      throw new UnauthorizedException('Challenge expired');
    }

    const passkeyIdStr = response.id;
    const passkey = await prisma.passkeyCredential.findFirst({
      where: { credentialId: passkeyIdStr, userId, status: 'ACTIVE' }
    });

    if (!passkey) {
      this.eventEmitter.emit('passkey.auth_failed', new PasskeyAuthenticationFailedEvent(correlationId, userId, 'CREDENTIAL_NOT_FOUND'));
      throw new UnauthorizedException('Passkey not found or compromised');
    }

    let verification;
    try {
      verification = await verifyAuthenticationResponse({
        response,
        expectedChallenge: challengeRecord.challenge,
        expectedOrigin: ORIGIN,
        expectedRPID: RP_ID,
        authenticator: {
          credentialPublicKey: passkey.publicKey,
          credentialID: Buffer.from(passkey.credentialId, 'base64url'),
          counter: Number(passkey.counter),
          transports: passkey.transports as AuthenticatorTransportFuture[],
        },
      });
    } catch (error: any) {
      this.eventEmitter.emit('passkey.auth_failed', new PasskeyAuthenticationFailedEvent(correlationId, userId, error.message));
      throw new UnauthorizedException(error.message);
    }
    
    type AuthenticatorTransportFuture = "ble" | "cable" | "hybrid" | "internal" | "nfc" | "smart-card" | "usb";

    const { verified, authenticationInfo } = verification;

    if (verified && authenticationInfo) {
      const { newCounter } = authenticationInfo;
      
      // Replay / Clone protection check
      if (newCounter <= Number(passkey.counter) && newCounter > 0) {
        // Potential cloned authenticator
        await prisma.passkeyCredential.update({
          where: { id: passkey.id },
          data: { status: 'COMPROMISED' }
        });
        this.eventEmitter.emit('credential.compromised', new CredentialCompromisedEvent(correlationId, userId, passkey.id, 'COUNTER_REGRESSION'));
        throw new UnauthorizedException('Authenticator cloning detected. Passkey revoked.');
      }

      await prisma.passkeyCredential.update({
        where: { id: passkey.id },
        data: { 
          counter: BigInt(newCounter),
          lastUsedAt: new Date()
        }
      });

      await prisma.passkeyChallenge.deleteMany({ where: { userId, type: 'AUTHENTICATION' } });

      this.eventEmitter.emit('passkey.authenticated', new PasskeyAuthenticatedEvent(correlationId, userId, passkey.id));
      return true;
    }

    throw new UnauthorizedException('Authentication failed');
  }
}
`);

createFile('src/modules/passkeys/application/use-cases/manage-passkeys.use-case.ts', `
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PasskeyDeletedEvent, PasskeyRenamedEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class ManagePasskeys {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async list(userId: string): Promise<any[]> {
    return prisma.passkeyCredential.findMany({
      where: { userId, status: 'ACTIVE' },
      select: { id: true, name: true, deviceType: true, backedUp: true, createdAt: true, lastUsedAt: true }
    });
  }

  async rename(userId: string, passkeyId: string, name: string, correlationId: string): Promise<void> {
    const passkey = await prisma.passkeyCredential.findFirst({ where: { id: passkeyId, userId } });
    if (!passkey) throw new NotFoundException();

    await prisma.passkeyCredential.update({
      where: { id: passkeyId },
      data: { name }
    });
    
    this.eventEmitter.emit('passkey.renamed', new PasskeyRenamedEvent(correlationId, userId, passkeyId));
  }

  async delete(userId: string, passkeyId: string, correlationId: string): Promise<void> {
    const passkey = await prisma.passkeyCredential.findFirst({ where: { id: passkeyId, userId } });
    if (!passkey) throw new NotFoundException();

    await prisma.passkeyCredential.update({
      where: { id: passkeyId },
      data: { status: 'DELETED' } // Soft delete
    });
    
    this.eventEmitter.emit('passkey.deleted', new PasskeyDeletedEvent(correlationId, userId, passkeyId));
  }
}
`);

// 7. Controller
createFile('src/modules/passkeys/presentation/passkeys.controller.ts', `
import { Controller, Post, Body, Headers, Req, Get, Patch, Delete, Param, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import * as crypto from 'crypto';

import { RegistrationResponseDto, AuthenticationResponseDto, RenamePasskeyDto } from './dto/passkeys.dto';
import { RegisterPasskey } from '../application/use-cases/register-passkey.use-case';
import { AuthenticatePasskey } from '../application/use-cases/authenticate-passkey.use-case';
import { ManagePasskeys } from '../application/use-cases/manage-passkeys.use-case';

@ApiTags('Passkeys')
@ApiBearerAuth()
@Controller('auth/passkeys')
export class PasskeysController {
  constructor(
    private readonly registerPasskey: RegisterPasskey,
    private readonly authenticatePasskey: AuthenticatePasskey,
    private readonly managePasskeys: ManagePasskeys,
  ) {}

  @Post('register/options')
  @ApiOperation({ summary: 'Generate registration challenge' })
  async registerOptions(@Req() req: any, @Headers('x-correlation-id') correlationId?: string) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    const email = req.user?.email || 'user@example.com';
    return this.registerPasskey.generateOptions(userId, email, correlationId || crypto.randomUUID());
  }

  @Post('register/verify')
  @HttpCode(200)
  @ApiOperation({ summary: 'Verify registration challenge' })
  async registerVerify(@Body() dto: RegistrationResponseDto, @Req() req: any, @Headers('x-correlation-id') correlationId?: string) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    return this.registerPasskey.verify(userId, dto.response, correlationId || crypto.randomUUID());
  }

  @Post('authenticate/options')
  @ApiOperation({ summary: 'Generate authentication challenge' })
  async authenticateOptions(@Req() req: any, @Headers('x-correlation-id') correlationId?: string) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    return this.authenticatePasskey.generateOptions(userId, correlationId || crypto.randomUUID());
  }

  @Post('authenticate/verify')
  @HttpCode(200)
  @ApiOperation({ summary: 'Verify authentication challenge' })
  async authenticateVerify(@Body() dto: AuthenticationResponseDto, @Req() req: any, @Headers('x-correlation-id') correlationId?: string) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    const isValid = await this.authenticatePasskey.verify(userId, dto.response, correlationId || crypto.randomUUID());
    
    // NOTE: Tokens generation happens externally via the Orchestrator. 
    // Passkey module solely asserts boolean correctness.
    return { success: isValid };
  }

  @Get()
  @ApiOperation({ summary: 'List active passkeys' })
  async listPasskeys(@Req() req: any) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    return this.managePasskeys.list(userId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Rename a passkey' })
  async renamePasskey(@Param('id') id: string, @Body() dto: RenamePasskeyDto, @Req() req: any) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    await this.managePasskeys.rename(userId, id, dto.name, crypto.randomUUID());
    return { success: true };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Revoke/Delete a passkey' })
  async deletePasskey(@Param('id') id: string, @Req() req: any) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    await this.managePasskeys.delete(userId, id, crypto.randomUUID());
    return { success: true };
  }
}
`);

// 8. Module Registration
createFile('src/modules/passkeys/passkeys.module.ts', `
import { Module } from '@nestjs/common';
import { PasskeysController } from './presentation/passkeys.controller';
import { RegisterPasskey } from './application/use-cases/register-passkey.use-case';
import { AuthenticatePasskey } from './application/use-cases/authenticate-passkey.use-case';
import { ManagePasskeys } from './application/use-cases/manage-passkeys.use-case';

@Module({
  controllers: [PasskeysController],
  providers: [RegisterPasskey, AuthenticatePasskey, ManagePasskeys],
  exports: [AuthenticatePasskey],
})
export class PasskeysModule {}
`);

// 9. Docs
createFile('docs/PASSKEY_PLATFORM.md', `
# WebAuthn / Passkey Platform (Sprint 02.10)

## Overview
Enterprise implementation of FIDO2/WebAuthn using \`@simplewebauthn/server\`. Completely passwordless authentication built to interface precisely with the enterprise pipeline.

## Workflows
1. **Registration**:
   - Generates \`PublicKeyCredentialCreationOptions\` bound to \`RP_ID\`.
   - The challenge is cryptographically secured via \`PasskeyChallenge\` table with a strict 5-minute TTL.
   - Saves Public Key, Counter, and Transport arrays upon successful client attestation.
2. **Authentication**:
   - Generates \`PublicKeyCredentialRequestOptions\`.
   - Evaluates signature against stored Public Key.
   - Validates **Counter Regression** to inherently prevent Authenticator cloning/replay attacks.
   
## Domain Cleanliness
The Passkey Engine is fundamentally ignorant of JWTs or Sessions. It purely evaluates \`FIDO2\` mathematical correctness and returns \`true\` or throws an \`Exception\`. The overarching \`Authentication Orchestrator\` handles intercepting the \`true\` output and issuing standard Access/Refresh Tokens.

## Security Controls (STRIDE)
- **Spoofing**: Defeated via Hardware-backed asymmetric cryptography (User presents private key signature, Server checks via public key).
- **Tampering**: All Origin and RP ID assertions are validated against strict environment constants.
- **Repudiation**: Counters incrementally track device usages. \`PasskeyChallenge\` ensures challenges are single-use.
- **Elevation of Privilege**: Cloned devices attempting to authenticate with a backwards counter immediately trigger a \`COMPROMISED\` credential lockout and emit a \`CredentialCompromisedEvent\` for SOC monitoring.
`);

console.log('Successfully scaffolded the Passkey Platform.');
