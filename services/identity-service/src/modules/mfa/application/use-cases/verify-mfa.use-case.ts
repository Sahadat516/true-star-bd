import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { authenticator } from 'otplib';
import * as crypto from 'crypto';
import { MfaVerifiedEvent, MfaEnabledEvent } from '../../../../shared/events/domain-events';
import { GenerateRecoveryCodes } from './generate-recovery-codes.use-case';

const prisma = new PrismaClient();
// Using the same placeholder key for scaffold decryption
const ENCRYPTION_KEY = Buffer.alloc(32); 

@Injectable()
export class VerifyMfa {
  constructor(
    private readonly eventEmitter: EventEmitter2,
    private readonly generateRecoveryCodes: GenerateRecoveryCodes
  ) {
    authenticator.options = { window: 1 }; // Drift window (1 step before/after = 90s total)
  }

  async execute(userId: string, methodId: string, token: string, correlationId: string, context: { ipAddress: string; userAgent: string }): Promise<{ recoveryCodes?: string[] }> {
    const method = await prisma.mfaMethod.findUnique({ where: { id: methodId, userId } });
    if (!method || method.status === 'LOCKED' || method.status === 'DISABLED') {
      throw new UnauthorizedException('Invalid MFA method');
    }

    // Decrypt Secret
    const [ivHex, encryptedHex, authTagHex] = method.encryptedSecret!.split(':');
    const decipher = crypto.createDecipheriv('aes-256-gcm', ENCRYPTION_KEY, Buffer.from(ivHex, 'hex'));
    decipher.setAuthTag(Buffer.from(authTagHex, 'hex'));
    let secret = decipher.update(encryptedHex, 'hex', 'utf8');
    secret += decipher.final('utf8');

    // Verify TOTP
    const isValid = authenticator.verify({ token, secret });

    await prisma.mfaAttempt.create({
      data: {
        methodId: method.id,
        isSuccessful: isValid,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent
      }
    });

    if (!isValid) {
      throw new UnauthorizedException('Invalid MFA token');
    }

    let recoveryCodes: string[] | undefined;

    // Transition from PENDING to ACTIVE if first time
    if (method.status === 'PENDING_ENROLLMENT') {
      await prisma.mfaMethod.update({
        where: { id: method.id },
        data: { status: 'ACTIVE', lastUsedAt: new Date(), isDefault: true } // Make default if first
      });
      this.eventEmitter.emit('mfa.enabled', new MfaEnabledEvent(correlationId, userId, method.id));
      
      // Auto-generate recovery codes on first enrollment
      recoveryCodes = await this.generateRecoveryCodes.execute(userId, correlationId);
    } else {
      await prisma.mfaMethod.update({
        where: { id: method.id },
        data: { lastUsedAt: new Date() }
      });
      this.eventEmitter.emit('mfa.verified', new MfaVerifiedEvent(correlationId, userId, method.id));
    }

    return { recoveryCodes };
  }
}
