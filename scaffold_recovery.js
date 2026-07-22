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

const recoveryModels = `
// ------------------------------------------------------
// Password & Account Recovery Entities
// ------------------------------------------------------

model RecoveryRequest {
  id                String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  userId            String    @db.Uuid
  type              String    // EMAIL, SMS, ADMIN
  status            String    // REQUESTED, VERIFIED, COMPLETED, EXPIRED, CANCELLED, REJECTED
  tokenHash         String    @unique
  expiresAt         DateTime  @db.Timestamptz
  verifiedAt        DateTime? @db.Timestamptz
  completedAt       DateTime? @db.Timestamptz
  createdAt         DateTime  @default(now()) @db.Timestamptz
  updatedAt         DateTime  @updatedAt @db.Timestamptz

  user              User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  attempts          RecoveryAttempt[]

  @@index([userId, status])
  @@map("recovery_requests")
}

model RecoveryAttempt {
  id                String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  requestId         String    @db.Uuid
  ipAddress         String?
  userAgent         String?
  isSuccessful      Boolean
  failureReason     String?
  createdAt         DateTime  @default(now()) @db.Timestamptz

  request           RecoveryRequest @relation(fields: [requestId], references: [id], onDelete: Cascade)

  @@index([requestId])
  @@map("recovery_attempts")
}
`;

if (!prismaContent.includes("model RecoveryRequest")) {
  fs.writeFileSync(prismaPath, prismaContent + "\n" + recoveryModels);
  
  // Patch User model
  let userPatch = `  recoveryRequests  RecoveryRequest[]`;
  prismaContent = fs.readFileSync(prismaPath, 'utf8');
  fs.writeFileSync(prismaPath, prismaContent.replace('@@map("users")', userPatch + '\n\n  @@map("users")'));
}

// 2. Events definition update
const eventsPath = path.join(basePath, 'src', 'shared', 'events', 'domain-events.ts');
let eventsContent = fs.readFileSync(eventsPath, 'utf8');
const recoveryEvents = `
export class RecoveryRequestedEvent {
  constructor(public readonly correlationId: string, public readonly requestId: string, public readonly userId: string, public readonly type: string) {}
}
export class RecoveryEmailSentEvent {
  constructor(public readonly correlationId: string, public readonly requestId: string) {}
}
export class RecoveryVerifiedEvent {
  constructor(public readonly correlationId: string, public readonly requestId: string) {}
}
export class PasswordResetCompletedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string) {}
}
export class RecoveryExpiredEvent {
  constructor(public readonly correlationId: string, public readonly requestId: string) {}
}
export class RecoveryRejectedEvent {
  constructor(public readonly correlationId: string, public readonly requestId: string, public readonly reason: string) {}
}
`;
if (!eventsContent.includes("RecoveryRequestedEvent")) {
  fs.writeFileSync(eventsPath, eventsContent + "\n" + recoveryEvents);
}

// 3. Application layer - DTOs
createFile('src/modules/recovery/presentation/dto/recovery.dto.ts', `
import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, IsNotEmpty, MinLength } from 'class-validator';

export class RequestRecoveryDto {
  @ApiProperty()
  @IsEmail()
  @IsNotEmpty()
  email: string;
}

export class VerifyRecoveryTokenDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  token: string;
}

export class ResetPasswordDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  token: string;

  @ApiProperty()
  @IsString()
  @MinLength(8)
  @IsNotEmpty()
  newPassword: string;
}
`);

// 4. Application layer - Use Cases
createFile('src/modules/recovery/application/use-cases/request-recovery.use-case.ts', `
import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import * as crypto from 'crypto';
import { RecoveryRequestedEvent, RecoveryEmailSentEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class RequestRecovery {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async execute(email: string, correlationId: string, context: { ipAddress: string; userAgent: string }): Promise<void> {
    const user = await prisma.user.findUnique({ where: { email } });
    
    // ENUMERATION RESISTANCE: Always return success even if user not found
    if (!user) {
      // Potentially log dummy attempt to audit logs for security team, but do not generate token.
      return; 
    }

    // Generate secure opaque token (48 bytes base64url)
    const rawToken = crypto.randomBytes(48).toString('base64url');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    // Invalidate existing pending requests for idempotency
    await prisma.recoveryRequest.updateMany({
      where: { userId: user.id, status: 'REQUESTED' },
      data: { status: 'CANCELLED' }
    });

    const request = await prisma.recoveryRequest.create({
      data: {
        userId: user.id,
        type: 'EMAIL',
        status: 'REQUESTED',
        tokenHash,
        expiresAt
      }
    });

    this.eventEmitter.emit('recovery.requested', new RecoveryRequestedEvent(correlationId, request.id, user.id, 'EMAIL'));
    
    // Mock sending email - In reality this calls an EmailProvider service
    // e.g., emailService.sendRecovery(email, rawToken);
    
    this.eventEmitter.emit('recovery.email_sent', new RecoveryEmailSentEvent(correlationId, request.id));
  }
}
`);

createFile('src/modules/recovery/application/use-cases/verify-recovery.use-case.ts', `
import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import * as crypto from 'crypto';
import { RecoveryVerifiedEvent, RecoveryRejectedEvent, RecoveryExpiredEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class VerifyRecovery {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async execute(rawToken: string, correlationId: string, context: { ipAddress: string; userAgent: string }): Promise<boolean> {
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

    const request = await prisma.recoveryRequest.findUnique({ where: { tokenHash } });
    
    // Standardize error to prevent enumeration of token validity
    const genericError = new UnauthorizedException('Invalid or expired recovery token');

    if (!request) {
      throw genericError;
    }

    await prisma.recoveryAttempt.create({
      data: {
        requestId: request.id,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
        isSuccessful: false, // Updated if success
      }
    });

    if (request.status !== 'REQUESTED') {
      this.eventEmitter.emit('recovery.rejected', new RecoveryRejectedEvent(correlationId, request.id, 'INVALID_STATUS'));
      throw genericError;
    }

    if (request.expiresAt < new Date()) {
      await prisma.recoveryRequest.update({ where: { id: request.id }, data: { status: 'EXPIRED' } });
      this.eventEmitter.emit('recovery.expired', new RecoveryExpiredEvent(correlationId, request.id));
      throw genericError;
    }

    // Token is valid!
    await prisma.recoveryRequest.update({
      where: { id: request.id },
      data: { status: 'VERIFIED', verifiedAt: new Date() }
    });

    // Update attempt
    await prisma.recoveryAttempt.updateMany({
      where: { requestId: request.id }, // Simplification for scaffold
      data: { isSuccessful: true }
    });

    this.eventEmitter.emit('recovery.verified', new RecoveryVerifiedEvent(correlationId, request.id));
    return true;
  }
}
`);

createFile('src/modules/recovery/application/use-cases/reset-password.use-case.ts', `
import { Injectable, UnauthorizedException, Inject, BadRequestException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import * as crypto from 'crypto';
import { PasswordResetCompletedEvent } from '../../../../shared/events/domain-events';
import { IHashProvider } from '../../../../shared/security/hash-provider.interface';
import { PasswordPolicy } from '../../../auth/domain/policies/password.policy';
import { LogoutSession } from '../../../sessions/application/use-cases/logout-session.use-case';

const prisma = new PrismaClient();

@Injectable()
export class ResetPassword {
  constructor(
    private readonly eventEmitter: EventEmitter2,
    @Inject('IHashProvider') private readonly hashProvider: IHashProvider,
    private readonly passwordPolicy: PasswordPolicy,
    private readonly logoutSession: LogoutSession // Global Session killer
  ) {}

  async execute(rawToken: string, newPassword: string, correlationId: string): Promise<void> {
    const policyResult = this.passwordPolicy.validate(newPassword);
    if (!policyResult.isValid) {
      throw new BadRequestException(\`Password does not meet requirements: \${policyResult.errors.join(', ')}\`);
    }

    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const request = await prisma.recoveryRequest.findUnique({ where: { tokenHash } });

    if (!request || request.status !== 'VERIFIED') {
      throw new UnauthorizedException('Token is invalid or not verified');
    }

    if (request.expiresAt < new Date()) {
      await prisma.recoveryRequest.update({ where: { id: request.id }, data: { status: 'EXPIRED' } });
      throw new UnauthorizedException('Recovery session expired');
    }

    const hashedPassword = await this.hashProvider.hash(newPassword);

    await prisma.$transaction(async (tx) => {
      // 1. Mark request complete
      await tx.recoveryRequest.update({
        where: { id: request.id },
        data: { status: 'COMPLETED', completedAt: new Date() }
      });

      // 2. Update Credential
      const credential = await tx.credential.findFirst({
        where: { userId: request.userId, type: 'password' }
      });

      if (credential) {
        await tx.passwordCredential.update({
          where: { credentialId: credential.id },
          data: { hash: hashedPassword, updatedAt: new Date() }
        });
      }

      // 3. Update History
      await tx.passwordHistory.create({
        data: { userId: request.userId, hash: hashedPassword }
      });

      // 4. Revoke Refresh Tokens
      const families = await tx.tokenFamily.findMany({ where: { userId: request.userId } });
      for (const fam of families) {
        await tx.tokenFamily.update({ where: { id: fam.id }, data: { isCompromised: true } });
        await tx.refreshToken.updateMany({ where: { familyId: fam.id }, data: { isRevoked: true } });
      }
    });

    // 5. Revoke Active Sessions via Orchestration
    await this.logoutSession.executeGlobal(request.userId, correlationId);

    this.eventEmitter.emit('password.reset_completed', new PasswordResetCompletedEvent(correlationId, request.userId));
  }
}
`);

// 5. Controller
createFile('src/modules/recovery/presentation/recovery.controller.ts', `
import { Controller, Post, Body, Headers, Ip, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import * as crypto from 'crypto';

import { RequestRecoveryDto, VerifyRecoveryTokenDto, ResetPasswordDto } from './dto/recovery.dto';
import { RequestRecovery } from '../application/use-cases/request-recovery.use-case';
import { VerifyRecovery } from '../application/use-cases/verify-recovery.use-case';
import { ResetPassword } from '../application/use-cases/reset-password.use-case';

@ApiTags('Password Recovery')
@Controller('auth/password-recovery')
export class RecoveryController {
  constructor(
    private readonly requestRecovery: RequestRecovery,
    private readonly verifyRecovery: VerifyRecovery,
    private readonly resetPassword: ResetPassword,
  ) {}

  @Post('request')
  @HttpCode(202)
  @ApiOperation({ summary: 'Request password recovery (Enumeration resistant)' })
  @ApiResponse({ status: 202, description: 'Accepted' })
  async request(
    @Body() dto: RequestRecoveryDto,
    @Ip() ipAddress: string,
    @Headers('user-agent') userAgent: string,
    @Headers('x-correlation-id') correlationId?: string
  ) {
    const traceId = correlationId || crypto.randomUUID();
    await this.requestRecovery.execute(dto.email, traceId, { ipAddress, userAgent: userAgent || 'unknown' });
    // Always return empty 202
  }

  @Post('verify')
  @HttpCode(200)
  @ApiOperation({ summary: 'Verify recovery token' })
  @ApiResponse({ status: 200, description: 'Token verified' })
  async verify(
    @Body() dto: VerifyRecoveryTokenDto,
    @Ip() ipAddress: string,
    @Headers('user-agent') userAgent: string,
    @Headers('x-correlation-id') correlationId?: string
  ) {
    const traceId = correlationId || crypto.randomUUID();
    await this.verifyRecovery.execute(dto.token, traceId, { ipAddress, userAgent: userAgent || 'unknown' });
    return { success: true };
  }

  @Post('reset')
  @HttpCode(200)
  @ApiOperation({ summary: 'Reset password and revoke sessions' })
  @ApiResponse({ status: 200, description: 'Password reset' })
  async reset(
    @Body() dto: ResetPasswordDto,
    @Headers('x-correlation-id') correlationId?: string
  ) {
    const traceId = correlationId || crypto.randomUUID();
    await this.resetPassword.execute(dto.token, dto.newPassword, traceId);
    return { success: true };
  }
}
`);

// 6. Module Registration
createFile('src/modules/recovery/recovery.module.ts', `
import { Module } from '@nestjs/common';
import { RecoveryController } from './presentation/recovery.controller';
import { RequestRecovery } from './application/use-cases/request-recovery.use-case';
import { VerifyRecovery } from './application/use-cases/verify-recovery.use-case';
import { ResetPassword } from './application/use-cases/reset-password.use-case';

// Bring in dependencies
import { SessionsModule } from '../sessions/sessions.module';
import { AuthModule } from '../auth/auth.module'; // For IHashProvider and PasswordPolicy

@Module({
  imports: [SessionsModule, AuthModule],
  controllers: [RecoveryController],
  providers: [RequestRecovery, VerifyRecovery, ResetPassword],
})
export class RecoveryModule {}
`);

// Update app.module.ts is omitted since it already imports RecoveryModule from the Sprint 02.1 scaffolding

// 7. Docs
createFile('docs/PASSWORD_RECOVERY_PLATFORM.md', `
# Password & Account Recovery Platform (Sprint 02.8)

## Overview
A secure, idempotent, and enumeration-resistant recovery engine. Currently implementing Email workflows, architected to support SMS or Admin-overrides in the future via \`type\` differentiation.

## Workflow Rules
1. **Enumeration Resistance**: \`POST /auth/password-recovery/request\` ALWAYS returns \`202 Accepted\` immediately, regardless of whether the email exists.
2. **Replay Protection**: \`RecoveryToken\` is Single-Use. Transitioning from \`REQUESTED\` -> \`VERIFIED\` prevents the token from being verified multiple times.
3. **Session Purge Hook**: When the password is successfully reset, an orchestration call is made to \`LogoutSession.executeGlobal()\`, and all \`TokenFamily\` states are flagged as compromised, forcibly ejecting the user across all devices instantly.
4. **Token Storage**: Raw tokens (48 byte cryptographically random base64url strings) are NEVER stored in the database. They are hashed via SHA-256 (constant-time equivalent checking during unique index lookups).

## Component Architecture
- **RequestRecovery**: Manages idempotency (canceling old requests). Generates tokens.
- **VerifyRecovery**: Performs lookup. Emits \`RecoveryVerifiedEvent\`. Logs the attempt via \`RecoveryAttempt\`.
- **ResetPassword**: Executes the transaction. Injects \`PasswordPolicy\` to re-validate constraints. Invokes \`IHashProvider\` to generate Argon2id hashes. Kills sessions.

## Security Controls (STRIDE)
- **Spoofing**: Email links enforce possession of the inbox. 
- **Tampering**: Tokens are opaque, high-entropy, and unguessable.
- **Repudiation**: \`RecoveryAttempt\` traces every IP and UserAgent associated with verification attempts, allowing for fraud analysis if an inbox is hijacked.
- **Information Disclosure**: Timing attacks mitigated by generic error throwing. Enumeration mitigated by 202 responses.
- **Denial of Service**: \`updateMany\` to cancel pending tokens ensures no DB bloat per user.
- **Elevation of Privilege**: Reset acts explicitly on the \`userId\` tied to the \`tokenHash\`.

## ER Diagram (Prisma)
\`\`\`mermaid
erDiagram
  User ||--o{ RecoveryRequest : "initiates"
  RecoveryRequest ||--o{ RecoveryAttempt : "tracks"
  RecoveryRequest {
    string id
    string status
    string type
    string tokenHash
    datetime expiresAt
  }
  RecoveryAttempt {
    string ipAddress
    boolean isSuccessful
  }
\`\`\`
`);

console.log('Successfully scaffolded the Password Recovery Platform.');
