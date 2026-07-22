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
      throw new BadRequestException(`Password does not meet requirements: ${policyResult.errors.join(', ')}`);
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
