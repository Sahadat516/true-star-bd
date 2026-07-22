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
        await this.logAttempt(user.id, email, context, false, `STATUS_${statusResult.reason}`);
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
