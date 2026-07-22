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

// Add accountStatus to User
if (!prismaContent.includes('accountStatus')) {
  prismaContent = prismaContent.replace(
    'isActive          Boolean   @default(true)',
    'isActive          Boolean   @default(true)\n  accountStatus     String    @default("PENDING_VERIFICATION") // ACTIVE, LOCKED, DISABLED, SUSPENDED, DELETED'
  );
}

const newModels = `
// ------------------------------------------------------
// Authentication Engine Entities
// ------------------------------------------------------

model AuthenticationAttempt {
  id                String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  userId            String?   @db.Uuid
  emailProvided     String?
  ipAddress         String?
  userAgent         String?
  isSuccessful      Boolean
  failureReason     String?   // INVALID_CREDENTIAL, ACCOUNT_LOCKED, NOT_FOUND
  createdAt         DateTime  @default(now()) @db.Timestamptz

  @@index([ipAddress])
  @@index([userId])
  @@map("authentication_attempts")
}
`;
if (!prismaContent.includes("model AuthenticationAttempt")) {
  fs.writeFileSync(prismaPath, prismaContent + "\n" + newModels);
} else {
  fs.writeFileSync(prismaPath, prismaContent);
}

// 2. Events definition update
const eventsPath = path.join(basePath, 'src', 'shared', 'events', 'domain-events.ts');
let eventsContent = fs.readFileSync(eventsPath, 'utf8');
const newEvents = `
export class AuthenticationStartedEvent {
  constructor(public readonly correlationId: string, public readonly email: string) {}
}
export class AuthenticationSucceededEvent {
  constructor(public readonly correlationId: string, public readonly userId: string) {}
}
export class AuthenticationFailedEvent {
  constructor(public readonly correlationId: string, public readonly email: string, public readonly reason: string) {}
}
export class AuthenticationRejectedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly reason: string) {}
}
export class CredentialVerifiedEvent {
  constructor(public readonly correlationId: string, public readonly credentialId: string) {}
}
export class CredentialRejectedEvent {
  constructor(public readonly correlationId: string, public readonly credentialId: string) {}
}
`;
if (!eventsContent.includes("AuthenticationSucceededEvent")) {
  fs.writeFileSync(eventsPath, eventsContent + "\n" + newEvents);
}

// 3. Application Use Cases
createFile('src/modules/auth/application/workflows/authenticate.workflow.ts', `
import { Injectable, Inject, UnauthorizedException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PrismaClient } from '@prisma/client';
import { IHashProvider } from '../../../../shared/security/hash-provider.interface';
import { EmailService } from '../../../users/domain/services/email.service';
import { AuthenticateDto, AuthenticationResultDto } from '../../presentation/dto/auth.dto';
import { 
  AuthenticationStartedEvent,
  AuthenticationSucceededEvent,
  AuthenticationFailedEvent,
  AuthenticationRejectedEvent,
  CredentialVerifiedEvent,
  CredentialRejectedEvent
} from '../../../../shared/events/domain-events';

const prisma = new PrismaClient(); // In production, inject PrismaService

export interface AuthenticationContext {
  correlationId: string;
  ipAddress: string;
  userAgent: string;
}

@Injectable()
export class AuthenticationWorkflow {
  constructor(
    @Inject('IHashProvider') private readonly hashProvider: IHashProvider,
    private readonly emailService: EmailService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async execute(dto: AuthenticateDto, context: AuthenticationContext): Promise<AuthenticationResultDto> {
    this.eventEmitter.emit('authentication.started', new AuthenticationStartedEvent(context.correlationId, dto.email));

    // Abstract generic error for enumeration resistance
    const genericAuthError = new UnauthorizedException('Invalid credentials');

    try {
      // 1. Normalize Identity
      const normalizedEmail = this.emailService.normalize(dto.email);

      // 2. Resolve User Identity
      const user = await prisma.user.findUnique({
        where: { email: normalizedEmail },
        include: { credentials: { include: { passwordData: true } } }
      });

      if (!user) {
        await this.logAttempt(null, normalizedEmail, context, false, 'NOT_FOUND');
        throw genericAuthError;
      }

      // 3. Evaluate Account Status
      if (user.accountStatus !== 'ACTIVE') {
        // We log the attempt, but we DO NOT leak that the account is suspended/pending vs bad password.
        await this.logAttempt(user.id, normalizedEmail, context, false, \`STATUS_\${user.accountStatus}\`);
        this.eventEmitter.emit('authentication.rejected', new AuthenticationRejectedEvent(context.correlationId, user.id, user.accountStatus));
        throw genericAuthError;
      }

      // 4. Load Credential
      const passwordCredential = user.credentials.find(c => c.type === 'password' && c.status === 'active');
      if (!passwordCredential || !passwordCredential.passwordData) {
        await this.logAttempt(user.id, normalizedEmail, context, false, 'NO_CREDENTIAL');
        throw genericAuthError;
      }

      // 5. Verify Credential
      const isValid = await this.hashProvider.verify(dto.password, passwordCredential.passwordData.hash);
      
      if (!isValid) {
        this.eventEmitter.emit('credential.rejected', new CredentialRejectedEvent(context.correlationId, passwordCredential.id));
        await this.logAttempt(user.id, normalizedEmail, context, false, 'INVALID_CREDENTIAL');
        throw genericAuthError; // Prevent enumeration
      }

      this.eventEmitter.emit('credential.verified', new CredentialVerifiedEvent(context.correlationId, passwordCredential.id));

      // 6. Needs Rehash check (Argon2id auto-migration support)
      if (this.hashProvider.needsRehash(passwordCredential.passwordData.hash)) {
        const newHash = await this.hashProvider.hash(dto.password);
        await prisma.passwordCredential.update({
          where: { credentialId: passwordCredential.id },
          data: { hash: newHash, updatedAt: new Date() }
        });
      }

      // 7. Success!
      await this.logAttempt(user.id, normalizedEmail, context, true);
      this.eventEmitter.emit('authentication.succeeded', new AuthenticationSucceededEvent(context.correlationId, user.id));

      // 8. Return Authentication Result (NO JWTs YET)
      return {
        userId: user.id,
        status: 'SUCCESS',
        authenticatedAt: new Date(),
        nextStep: 'SESSION_INITIALIZATION' // Handed off to Session/JWT engine later
      };

    } catch (error) {
      if (!(error instanceof UnauthorizedException)) {
        this.eventEmitter.emit('authentication.failed', new AuthenticationFailedEvent(context.correlationId, dto.email, 'SYSTEM_ERROR'));
        throw genericAuthError; // Mask internal server errors in presentation
      }
      this.eventEmitter.emit('authentication.failed', new AuthenticationFailedEvent(context.correlationId, dto.email, 'UNAUTHORIZED'));
      throw error;
    }
  }

  private async logAttempt(userId: string | null, email: string, context: AuthenticationContext, isSuccessful: boolean, failureReason?: string) {
    await prisma.authenticationAttempt.create({
      data: {
        userId,
        emailProvided: email,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
        isSuccessful,
        failureReason,
      }
    });
  }
}
`);

// 4. Update Auth API DTOs
let authDtoPath = path.join(basePath, 'src', 'modules', 'auth', 'presentation', 'dto', 'auth.dto.ts');
let authDtoContent = fs.readFileSync(authDtoPath, 'utf8');
const newDtos = `
export class AuthenticateDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'StrongP@ssw0rd!' })
  @IsString()
  @IsNotEmpty()
  password: string;
}

export class AuthenticationResultDto {
  @ApiProperty()
  userId: string;

  @ApiProperty()
  status: string;

  @ApiProperty()
  authenticatedAt: Date;

  @ApiProperty({ description: 'Indicates the next stage of the pipeline (e.g., SESSION_INITIALIZATION, MFA_REQUIRED)' })
  nextStep: string;
}
`;
if (!authDtoContent.includes("AuthenticateDto")) {
  fs.writeFileSync(authDtoPath, authDtoContent + "\n" + newDtos);
}

// 5. Update AuthController
let authControllerPath = path.join(basePath, 'src', 'modules', 'auth', 'presentation', 'auth.controller.ts');
let authControllerContent = fs.readFileSync(authControllerPath, 'utf8');

if (!authControllerContent.includes('AuthenticationWorkflow')) {
  authControllerContent = authControllerContent.replace(
    "import { RegistrationWorkflow } from '../application/workflows/registration.workflow';",
    "import { RegistrationWorkflow } from '../application/workflows/registration.workflow';\nimport { AuthenticationWorkflow } from '../application/workflows/authenticate.workflow';"
  );
  authControllerContent = authControllerContent.replace(
    "RegisterUserDto, UserRegistrationResponseDto } from './dto/auth.dto';",
    "RegisterUserDto, UserRegistrationResponseDto, AuthenticateDto, AuthenticationResultDto } from './dto/auth.dto';"
  );
  authControllerContent = authControllerContent.replace(
    "constructor(private readonly registrationWorkflow: RegistrationWorkflow) {}",
    "constructor(\n    private readonly registrationWorkflow: RegistrationWorkflow,\n    private readonly authenticationWorkflow: AuthenticationWorkflow\n  ) {}"
  );
  
  const loginEndpoint = `
  @Post('login')
  @ApiOperation({ summary: 'Orchestrated Enterprise Authentication Engine' })
  @ApiResponse({ status: 200, type: AuthenticationResultDto })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(
    @Body() dto: AuthenticateDto,
    @Ip() ipAddress: string,
    @Headers('user-agent') userAgent: string,
    @Headers('x-correlation-id') correlationId?: string,
  ): Promise<AuthenticationResultDto> {
    const traceId = correlationId || crypto.randomUUID();
    return this.authenticationWorkflow.execute(dto, {
      correlationId: traceId,
      ipAddress: ipAddress || 'unknown',
      userAgent: userAgent || 'unknown',
    });
  }
`;
  authControllerContent = authControllerContent.replace(
    "export class AuthController {",
    "export class AuthController {\n" + loginEndpoint
  );
  fs.writeFileSync(authControllerPath, authControllerContent);
}

// 6. Update AuthModule
let authModulePath = path.join(basePath, 'src', 'modules', 'auth', 'auth.module.ts');
let authModuleContent = fs.readFileSync(authModulePath, 'utf8');

if (!authModuleContent.includes('AuthenticationWorkflow')) {
  authModuleContent = authModuleContent.replace(
    "import { RegistrationWorkflow } from './application/workflows/registration.workflow';",
    "import { RegistrationWorkflow } from './application/workflows/registration.workflow';\nimport { AuthenticationWorkflow } from './application/workflows/authenticate.workflow';"
  );
  authModuleContent = authModuleContent.replace(
    "RegistrationWorkflow,",
    "RegistrationWorkflow,\n    AuthenticationWorkflow,"
  );
  fs.writeFileSync(authModulePath, authModuleContent);
}

// 7. Documentation
createFile('docs/AUTHENTICATION_ENGINE.md', `
# Enterprise Authentication Engine (Sprint 02.5)

## Overview
A pipeline-based authentication engine constructed specifically for enumerative resistance, observability, and strict account status validation.

## Constraint Enforcement
- **NO JWTs Issued**: This sprint isolates purely the Identity Verification phase. The pipeline returns an \`AuthenticationResult\` referencing \`nextStep: 'SESSION_INITIALIZATION'\`. Session and MFA evaluations will inject into this pipeline in subsequent sprints.
- **Enumeration Resistance**: Bad password, missing account, suspended account, pending verification - **all** return \`401 Unauthorized ("Invalid credentials")\` directly to the client. Real reasons are logged internally securely inside \`AuthenticationAttempt\`.
- **Side-channel Mitigation**: The \`IHashProvider\` continues to mandate constant-time cryptographic equivalence verification via Argon2 underlying binaries.

## Authentication State Flow
\`\`\`mermaid
stateDiagram-v2
    [*] --> Request_Received
    Request_Received --> Identity_Resolved
    Identity_Resolved --> Status_Checked
    Status_Checked --> Credential_Verified
    Credential_Verified --> Success
    
    Identity_Resolved --> Masked_Failure : User not found
    Status_Checked --> Masked_Failure : Account Suspended/Locked
    Credential_Verified --> Masked_Failure : Password Mismatch
    Masked_Failure --> [*] : 401 Unauthorized
    Success --> [*] : AuthenticationResult (Next: SESSION)
\`\`\`

## Architecture Sequence
\`\`\`mermaid
sequenceDiagram
    participant C as Client
    participant API as AuthController
    participant W as AuthWorkflow
    participant E as EmailService
    participant DB as Prisma
    participant H as HashProvider
    participant B as EventBus

    C->>API: POST /auth/login
    API->>W: execute()
    W->>B: emit(AuthenticationStarted)
    W->>E: normalize(email)
    W->>DB: findUnique(email)
    alt Status Check Failed
        W->>DB: logAttempt(STATUS_LOCKED)
        W->>B: emit(AuthenticationRejected)
        W-->>API: throw 401
    end
    W->>H: verify(password, hash)
    alt Hash Matches
        W->>DB: logAttempt(SUCCESS)
        W->>B: emit(AuthenticationSucceeded)
        W-->>API: AuthenticationResult
        API-->>C: 200 OK
    else Hash Mismatch
        W->>DB: logAttempt(INVALID_CREDENTIAL)
        W->>B: emit(AuthenticationFailed)
        W-->>API: throw 401
    end
\`\`\`

## Recovery Strategy
- **Locked Accounts**: \`AuthenticationAttempt\` tracking provides the substrate for Account Lockout strategies. Future lockout engines will monitor these failed attempts grouped by IP or User ID and transition the user's \`accountStatus\` to \`LOCKED\`, shutting down further pipeline penetration dynamically.
`);

console.log('Successfully scaffolded the Enterprise Authentication Engine.');
