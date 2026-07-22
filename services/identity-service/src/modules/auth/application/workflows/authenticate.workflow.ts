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
        await this.logAttempt(user.id, normalizedEmail, context, false, `STATUS_${user.accountStatus}`);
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
