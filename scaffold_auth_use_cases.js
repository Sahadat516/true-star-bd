const fs = require('fs');
const path = require('path');

const basePath = path.join(__dirname, 'services', 'identity-service');
const authCasesPath = path.join(basePath, 'src', 'modules', 'auth', 'application', 'use-cases');

function createFile(filePath, content) {
  const fullPath = path.join(basePath, filePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content.trim() + '\n', 'utf8');
}

// 1. Create specific Use Cases for Authentication Pipeline
createFile('src/modules/auth/application/use-cases/validate-authentication-request.use-case.ts', `
import { Injectable, BadRequestException } from '@nestjs/common';
import { AuthenticateDto } from '../../presentation/dto/auth.dto';
import { EmailService } from '../../../users/domain/services/email.service';

@Injectable()
export class ValidateAuthenticationRequest {
  constructor(private readonly emailService: EmailService) {}

  execute(dto: AuthenticateDto): { email: string; password: string } {
    if (!dto.email || !dto.password) {
      throw new BadRequestException('Email and password are required');
    }
    const normalizedEmail = this.emailService.normalize(dto.email);
    return { email: normalizedEmail, password: dto.password };
  }
}
`);

createFile('src/modules/auth/application/use-cases/resolve-identity.use-case.ts', `
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient(); // Inject PrismaService in production

@Injectable()
export class ResolveIdentity {
  async execute(normalizedEmail: string): Promise<any> {
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: { credentials: { include: { passwordData: true } } }
    });
    
    // We do NOT throw UnauthorizedException here to allow the workflow to handle it.
    // Instead, we return null if not found.
    return user;
  }
}
`);

createFile('src/modules/auth/application/use-cases/evaluate-account-status.use-case.ts', `
import { Injectable } from '@nestjs/common';

@Injectable()
export class EvaluateAccountStatus {
  execute(user: any): { isAllowed: boolean; reason?: string } {
    if (user.accountStatus === 'ACTIVE') {
      return { isAllowed: true };
    }
    return { isAllowed: false, reason: user.accountStatus };
  }
}
`);

createFile('src/modules/auth/application/use-cases/verify-credential.use-case.ts', `
import { Injectable, Inject } from '@nestjs/common';
import { IHashProvider } from '../../../../shared/security/hash-provider.interface';

@Injectable()
export class VerifyCredential {
  constructor(@Inject('IHashProvider') private readonly hashProvider: IHashProvider) {}

  async execute(password: string, user: any): Promise<{ isValid: boolean; credentialId?: string; needsRehash?: boolean }> {
    const passwordCredential = user.credentials.find((c: any) => c.type === 'password' && c.status === 'active');
    
    if (!passwordCredential || !passwordCredential.passwordData) {
      return { isValid: false };
    }

    const isValid = await this.hashProvider.verify(password, passwordCredential.passwordData.hash);
    
    if (isValid) {
      const needsRehash = this.hashProvider.needsRehash(passwordCredential.passwordData.hash);
      return { isValid: true, credentialId: passwordCredential.id, needsRehash };
    }

    return { isValid: false, credentialId: passwordCredential.id };
  }
}
`);

createFile('src/modules/auth/application/use-cases/build-authentication-result.use-case.ts', `
import { Injectable } from '@nestjs/common';
import { AuthenticationResultDto } from '../../presentation/dto/auth.dto';

@Injectable()
export class BuildAuthenticationResult {
  execute(userId: string): AuthenticationResultDto {
    return {
      userId,
      status: 'SUCCESS',
      authenticatedAt: new Date(),
      nextStep: 'SESSION_INITIALIZATION'
    };
  }
}
`);

// 2. The Orchestrator (AuthenticateWithPassword)
createFile('src/modules/auth/application/use-cases/authenticate-with-password.use-case.ts', `
import { Injectable, UnauthorizedException, InternalServerErrorException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PrismaClient } from '@prisma/client';

import { AuthenticateDto, AuthenticationResultDto } from '../../presentation/dto/auth.dto';
import { ValidateAuthenticationRequest } from './validate-authentication-request.use-case';
import { ResolveIdentity } from './resolve-identity.use-case';
import { EvaluateAccountStatus } from './evaluate-account-status.use-case';
import { VerifyCredential } from './verify-credential.use-case';
import { BuildAuthenticationResult } from './build-authentication-result.use-case';

import { 
  AuthenticationStartedEvent,
  AuthenticationSucceededEvent,
  AuthenticationFailedEvent,
  AuthenticationRejectedEvent,
  CredentialVerifiedEvent,
  CredentialRejectedEvent
} from '../../../../shared/events/domain-events';

const prisma = new PrismaClient(); // Inject PrismaService in production

export interface AuthenticationContext {
  correlationId: string;
  ipAddress: string;
  userAgent: string;
}

@Injectable()
export class AuthenticateWithPassword {
  constructor(
    private readonly validateRequest: ValidateAuthenticationRequest,
    private readonly resolveIdentity: ResolveIdentity,
    private readonly evaluateStatus: EvaluateAccountStatus,
    private readonly verifyCredential: VerifyCredential,
    private readonly buildResult: BuildAuthenticationResult,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async execute(dto: AuthenticateDto, context: AuthenticationContext): Promise<AuthenticationResultDto> {
    this.eventEmitter.emit('authentication.started', new AuthenticationStartedEvent(context.correlationId, dto.email));
    const genericAuthError = new UnauthorizedException('Invalid credentials');

    try {
      // 1 & 2 & 3. Validate and Normalize
      const { email, password } = this.validateRequest.execute(dto);

      // 4. Resolve User Identity
      const user = await this.resolveIdentity.execute(email);
      if (!user) {
        await this.logAttempt(null, email, context, false, 'NOT_FOUND');
        throw genericAuthError;
      }

      // 5 & 6 & 7. Check account status & verification status
      const statusResult = this.evaluateStatus.execute(user);
      if (!statusResult.isAllowed) {
        await this.logAttempt(user.id, email, context, false, \`STATUS_\${statusResult.reason}\`);
        this.eventEmitter.emit('authentication.rejected', new AuthenticationRejectedEvent(context.correlationId, user.id, statusResult.reason || 'UNKNOWN'));
        throw genericAuthError;
      }

      // 8 & 9. Load and Verify Credential
      const credentialResult = await this.verifyCredential.execute(password, user);
      if (!credentialResult.isValid) {
        if (credentialResult.credentialId) {
          this.eventEmitter.emit('credential.rejected', new CredentialRejectedEvent(context.correlationId, credentialResult.credentialId));
        }
        await this.logAttempt(user.id, email, context, false, 'INVALID_CREDENTIAL');
        throw genericAuthError;
      }

      this.eventEmitter.emit('credential.verified', new CredentialVerifiedEvent(context.correlationId, credentialResult.credentialId!));

      // 10. Publish Events and Log Attempt
      await this.logAttempt(user.id, email, context, true);
      this.eventEmitter.emit('authentication.succeeded', new AuthenticationSucceededEvent(context.correlationId, user.id));

      // 11. Return AuthenticationResult
      return this.buildResult.execute(user.id);

    } catch (error) {
      if (!(error instanceof UnauthorizedException)) {
        this.eventEmitter.emit('authentication.failed', new AuthenticationFailedEvent(context.correlationId, dto.email, 'SYSTEM_ERROR'));
        throw genericAuthError;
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

// 3. Update AuthModule
let authModulePath = path.join(basePath, 'src', 'modules', 'auth', 'auth.module.ts');
let authModuleContent = fs.readFileSync(authModulePath, 'utf8');

if (!authModuleContent.includes('AuthenticateWithPassword')) {
  const importsToAdd = `
import { ValidateAuthenticationRequest } from './application/use-cases/validate-authentication-request.use-case';
import { ResolveIdentity } from './application/use-cases/resolve-identity.use-case';
import { EvaluateAccountStatus } from './application/use-cases/evaluate-account-status.use-case';
import { VerifyCredential } from './application/use-cases/verify-credential.use-case';
import { BuildAuthenticationResult } from './application/use-cases/build-authentication-result.use-case';
import { AuthenticateWithPassword } from './application/use-cases/authenticate-with-password.use-case';
`;

  authModuleContent = authModuleContent.replace(
    "import { AuthenticationWorkflow } from './application/workflows/authenticate.workflow';",
    importsToAdd
  );
  
  const providersToAdd = `
    ValidateAuthenticationRequest,
    ResolveIdentity,
    EvaluateAccountStatus,
    VerifyCredential,
    BuildAuthenticationResult,
    AuthenticateWithPassword,
`;
  authModuleContent = authModuleContent.replace(
    "AuthenticationWorkflow,",
    providersToAdd
  );
  
  fs.writeFileSync(authModulePath, authModuleContent);
}

// 4. Update AuthController
let authControllerPath = path.join(basePath, 'src', 'modules', 'auth', 'presentation', 'auth.controller.ts');
let authControllerContent = fs.readFileSync(authControllerPath, 'utf8');

authControllerContent = authControllerContent.replace(
  "import { AuthenticationWorkflow } from '../application/workflows/authenticate.workflow';",
  "import { AuthenticateWithPassword } from '../application/use-cases/authenticate-with-password.use-case';"
);
authControllerContent = authControllerContent.replace(
  "private readonly authenticationWorkflow: AuthenticationWorkflow",
  "private readonly authenticateWithPassword: AuthenticateWithPassword"
);
authControllerContent = authControllerContent.replace(
  "return this.authenticationWorkflow.execute(",
  "return this.authenticateWithPassword.execute("
);
fs.writeFileSync(authControllerPath, authControllerContent);

console.log('Successfully refactored Authentication Engine into independent use cases.');
