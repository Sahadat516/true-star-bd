import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { generateRegistrationOptions, verifyRegistrationResponse } from '@simplewebauthn/server';
import { PasskeyRegistrationStartedEvent, PasskeyRegisteredEvent } from '../../../../shared/events/domain-events';
import { RP_NAME, RP_ID, ORIGIN } from '../../passkeys.constants';

const prisma = new PrismaClient();

@Injectable()
export class RegisterPasskey {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async generateOptions(userId: string, email: string, correlationId: string): Promise<any> {
    const userPasskeys = await prisma.passkeyCredential.findMany({ where: { userId, status: 'ACTIVE' } });

    const options = await generateRegistrationOptions({
      rpName: RP_NAME,
      rpID: RP_ID,
      userID: userId,
      userName: email,
      attestationType: 'none',
      excludeCredentials: userPasskeys.map(passkey => ({
        id: Buffer.from(passkey.credentialId, 'base64url'),
        type: 'public-key',
      })),
      authenticatorSelection: {
        residentKey: 'preferred',
        userVerification: 'preferred',
      },
    });

    const challenge = await prisma.passkeyChallenge.create({
      data: {
        userId,
        challenge: options.challenge,
        type: 'REGISTRATION',
        expiresAt: new Date(Date.now() + 5 * 60 * 1000) // 5 mins
      }
    });

    this.eventEmitter.emit('passkey.registration_started', new PasskeyRegistrationStartedEvent(correlationId, userId, challenge.id));

    return options;
  }

  async verify(userId: string, response: any, correlationId: string): Promise<any> {
    const challengeRecord = await prisma.passkeyChallenge.findFirst({
      where: { userId, type: 'REGISTRATION' },
      orderBy: { createdAt: 'desc' }
    });

    if (!challengeRecord || challengeRecord.expiresAt < new Date()) {
      throw new BadRequestException('Challenge expired or not found');
    }

    let verification;
    try {
      verification = await verifyRegistrationResponse({
        response,
        expectedChallenge: challengeRecord.challenge,
        expectedOrigin: ORIGIN,
        expectedRPID: RP_ID,
      });
    } catch (error: any) {
      throw new BadRequestException(error.message);
    }

    const { verified, registrationInfo } = verification;

    if (verified && registrationInfo) {
      const { credentialPublicKey, credentialID, counter, credentialDeviceType, credentialBackedUp } = registrationInfo;

      const newPasskey = await prisma.passkeyCredential.create({
        data: {
          userId,
          credentialId: Buffer.from(credentialID).toString('base64url'),
          publicKey: Buffer.from(credentialPublicKey),
          counter: BigInt(counter),
          deviceType: credentialDeviceType,
          backedUp: credentialBackedUp,
          transports: response.response.transports || [],
        },
      });

      // Cleanup challenges
      await prisma.passkeyChallenge.deleteMany({ where: { userId, type: 'REGISTRATION' } });

      this.eventEmitter.emit('passkey.registered', new PasskeyRegisteredEvent(correlationId, userId, newPasskey.id));

      return { verified: true };
    }

    throw new BadRequestException('Verification failed');
  }
}
