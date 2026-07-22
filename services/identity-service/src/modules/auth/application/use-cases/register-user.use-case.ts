import { Injectable, Inject, BadRequestException, ConflictException, ForbiddenException } from '@nestjs/common';
import { IHashProvider } from '../../../../shared/security/hash-provider.interface';
import { PasswordPolicy } from '../../domain/policies/password.policy';
import { PrismaClient } from '@prisma/client';
import { RegisterUserDto } from '../../presentation/dto/auth.dto';

// In a real application, these would be properly injected from their respective modules
// For the sake of architecture demonstration, we import the types.
import { RiskService } from '../../../risk/application/services/risk.service';
import { VerificationService } from '../../../verification/application/services/verification.service';
import { ProfileService } from '../../../profile/application/services/profile.service';
import { DevicesService } from '../../../devices/application/services/devices.service';
import { SessionsService } from '../../../sessions/application/services/sessions.service';

const prisma = new PrismaClient();

export interface RegistrationContext {
  ipAddress: string;
  userAgent: string;
  deviceFingerprint: string;
}

@Injectable()
export class RegisterUserUseCase {
  constructor(
    @Inject('IHashProvider') private readonly hashProvider: IHashProvider,
    private readonly passwordPolicy: PasswordPolicy,
    // Cross-module dependencies (Orchestration)
    private readonly riskService: RiskService,
    private readonly verificationService: VerificationService,
    private readonly profileService: ProfileService,
    private readonly deviceService: DevicesService,
    private readonly sessionService: SessionsService,
  ) {}

  async execute(dto: RegisterUserDto, context: RegistrationContext): Promise<any> {
    // ---------------------------------------------------------
    // 1. Identity & Credential (Validation)
    // ---------------------------------------------------------
    const policyResult = this.passwordPolicy.validate(dto.password);
    if (!policyResult.isValid) {
      throw new BadRequestException(`Password does not meet requirements: ${policyResult.errors.join(', ')}`);
    }

    const existingUser = await prisma.user.findUnique({ where: { email: dto.email } });
    if (existingUser) {
      throw new ConflictException('Email already in use');
    }

    // ---------------------------------------------------------
    // 2. Risk Engine
    // ---------------------------------------------------------
    // Evaluates IP reputation, velocity, known botnets, etc.
    const riskScore = await this.riskService.evaluateRegistrationRisk({
      email: dto.email,
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });
    
    if (riskScore.level === 'CRITICAL') {
      throw new ForbiddenException('Registration blocked by security policy');
    }

    const hashedPassword = await this.hashProvider.hash(dto.password);

    // ---------------------------------------------------------
    // 3. Account Creation & Credential Persistence
    // ---------------------------------------------------------
    const user = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: { email: dto.email, isActive: true } // Usually isActive is false until verification
      });

      const credential = await tx.credential.create({
        data: { userId: newUser.id, type: 'password', status: 'active' }
      });

      await tx.passwordCredential.create({
        data: { credentialId: credential.id, hash: hashedPassword, algorithm: 'argon2id' }
      });

      await tx.passwordHistory.create({
        data: { userId: newUser.id, hash: hashedPassword }
      });

      return newUser;
    });

    // ---------------------------------------------------------
    // 4. Verification
    // ---------------------------------------------------------
    const verificationContext = await this.verificationService.initiateEmailVerification(user.id, user.email);

    // ---------------------------------------------------------
    // 5. Profile Initialization
    // ---------------------------------------------------------
    await this.profileService.initializeDefaultProfile(user.id);

    // ---------------------------------------------------------
    // 6. Device Trust
    // ---------------------------------------------------------
    const device = await this.deviceService.registerDevice({
      userId: user.id,
      fingerprint: context.deviceFingerprint,
      ipAddress: context.ipAddress,
    });

    // ---------------------------------------------------------
    // 7. Session Generation
    // ---------------------------------------------------------
    const sessionTokens = await this.sessionService.createSession({
      userId: user.id,
      deviceId: device.id,
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
      riskLevel: riskScore.level,
    });

    return {
      user: { id: user.id, email: user.email },
      tokens: sessionTokens,
      verificationRequired: true,
      deviceId: device.id,
    };
  }
}
