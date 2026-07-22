import { Injectable, Inject, ConflictException, InternalServerErrorException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PrismaClient } from '@prisma/client';
import { IHashProvider } from '../../../../shared/security/hash-provider.interface';
import { PasswordPolicy } from '../../domain/policies/password.policy';
import { EmailService } from '../../../users/domain/services/email.service';
import { RegisterUserDto, UserRegistrationResponseDto } from '../../presentation/dto/auth.dto';
import { 
  RegistrationStartedEvent, 
  IdentityCreatedEvent, 
  CredentialCreatedEvent, 
  UserCreatedEvent, 
  VerificationRequestedEvent, 
  RegistrationCompletedEvent, 
  AuditLoggedEvent 
} from '../../../../shared/events/domain-events';

const prisma = new PrismaClient(); // In production, inject PrismaService

export interface RegistrationContext {
  correlationId: string;
  idempotencyKey?: string;
}

@Injectable()
export class RegistrationWorkflow {
  constructor(
    @Inject('IHashProvider') private readonly hashProvider: IHashProvider,
    private readonly passwordPolicy: PasswordPolicy,
    private readonly emailService: EmailService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async execute(dto: RegisterUserDto, context: RegistrationContext): Promise<UserRegistrationResponseDto> {
    this.eventEmitter.emit('registration.started', new RegistrationStartedEvent(context.correlationId, dto.email));

    // 1 & 2 & 3. Normalize & Validate Email
    const normalizedEmail = this.emailService.normalize(dto.email);
    this.emailService.checkDisposable(normalizedEmail);

    // 4. Duplicate Email Policy
    const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existingUser) {
      this.eventEmitter.emit('audit.logged', new AuditLoggedEvent(context.correlationId, 'REGISTER', 'FAILED_DUPLICATE'));
      throw new ConflictException('Email already in use');
    }

    // 5. Password Policy
    const policyResult = this.passwordPolicy.validate(dto.password);
    if (!policyResult.isValid) {
      throw new ConflictException(`Weak password: ${policyResult.errors.join(', ')}`);
    }

    const hashedPassword = await this.hashProvider.hash(dto.password);

    try {
      // 6, 7, 8. Create Identity, Credential, and User Atomically
      const result = await prisma.$transaction(async (tx) => {
        // User Creation
        const user = await tx.user.create({
          data: { email: normalizedEmail, isActive: false }
        });
        this.eventEmitter.emit('user.created', new UserCreatedEvent(context.correlationId, user.id, user.email));

        // Identity Creation
        const identity = await tx.identity.create({
          data: { userId: user.id, provider: 'local', providerId: user.id }
        });
        this.eventEmitter.emit('identity.created', new IdentityCreatedEvent(context.correlationId, identity.id));

        // Credential Creation
        const credential = await tx.credential.create({
          data: { userId: user.id, type: 'password', status: 'active' }
        });
        await tx.passwordCredential.create({
          data: { credentialId: credential.id, hash: hashedPassword, algorithm: 'argon2id' }
        });
        await tx.passwordHistory.create({
          data: { userId: user.id, hash: hashedPassword }
        });
        this.eventEmitter.emit('credential.created', new CredentialCreatedEvent(context.correlationId, credential.id));

        // 11. Write Audit Log (in transaction)
        await tx.auditEvent.create({
          data: {
            actorId: user.id,
            action: 'REGISTER_USER',
            resource: 'USER',
            resourceId: user.id,
            status: 'SUCCESS'
          }
        });

        return user;
      });

      // 9 & 10. Generate Verification Token and Publish Verification Request
      // We publish the event and let the Verification Service listener handle the token generation and email dispatch.
      this.eventEmitter.emit('verification.requested', new VerificationRequestedEvent(context.correlationId, result.id, result.email));
      
      this.eventEmitter.emit('registration.completed', new RegistrationCompletedEvent(context.correlationId, result.id));

      // 12. Return Standardized Response
      return { id: result.id, email: result.email };

    } catch (error) {
      this.eventEmitter.emit('audit.logged', new AuditLoggedEvent(context.correlationId, 'REGISTER', 'FAILED_TRANSACTION'));
      throw new InternalServerErrorException('Registration workflow failed during execution', { cause: error });
    }
  }
}
