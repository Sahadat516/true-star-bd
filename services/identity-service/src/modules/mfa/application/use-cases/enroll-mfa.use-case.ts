import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { authenticator } from 'otplib';
import * as crypto from 'crypto';
import { MfaEnrollmentStartedEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();
const ENCRYPTION_KEY = crypto.randomBytes(32); // In production, loaded via KMS/Vault config

@Injectable()
export class EnrollMfa {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async execute(userId: string, email: string, correlationId: string): Promise<{ methodId: string, provisioningUri: string, secretBackup: string }> {
    // 1. Generate TOTP Secret
    const secret = authenticator.generateSecret();
    
    // 2. Encrypt Secret for Storage (AES-256-GCM)
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-gcm', ENCRYPTION_KEY, iv);
    let encrypted = cipher.update(secret, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const authTag = cipher.getAuthTag().toString('hex');
    const encryptedPayload = `${iv.toString('hex')}:${encrypted}:${authTag}`;

    // 3. Persist Pending Enrollment
    const method = await prisma.mfaMethod.create({
      data: {
        userId,
        type: 'TOTP',
        status: 'PENDING_ENROLLMENT',
        encryptedSecret: encryptedPayload,
      }
    });

    // 4. Generate Provisioning URI
    const provisioningUri = authenticator.keyuri(email, 'EnterprisePlatform', secret);

    this.eventEmitter.emit('mfa.enrollment_started', new MfaEnrollmentStartedEvent(correlationId, userId, method.id));

    return {
      methodId: method.id,
      provisioningUri,
      secretBackup: secret // Shown once to user
    };
  }
}
