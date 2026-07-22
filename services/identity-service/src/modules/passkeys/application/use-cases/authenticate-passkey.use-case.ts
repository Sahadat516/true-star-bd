import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { generateAuthenticationOptions, verifyAuthenticationResponse } from '@simplewebauthn/server';
import { PasskeyAuthenticationStartedEvent, PasskeyAuthenticatedEvent, PasskeyAuthenticationFailedEvent, CredentialCompromisedEvent } from '../../../../shared/events/domain-events';
import { RP_ID, ORIGIN } from '../../passkeys.constants';

const prisma = new PrismaClient();

@Injectable()
export class AuthenticatePasskey {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async generateOptions(userId: string, correlationId: string): Promise<any> {
    const userPasskeys = await prisma.passkeyCredential.findMany({ where: { userId, status: 'ACTIVE' } });

    const options = await generateAuthenticationOptions({
      rpID: RP_ID,
      allowCredentials: userPasskeys.map(passkey => ({
        id: Buffer.from(passkey.credentialId, 'base64url'),
        type: 'public-key',
      })),
      userVerification: 'preferred',
    });

    const challenge = await prisma.passkeyChallenge.create({
      data: {
        userId,
        challenge: options.challenge,
        type: 'AUTHENTICATION',
        expiresAt: new Date(Date.now() + 5 * 60 * 1000)
      }
    });

    this.eventEmitter.emit('passkey.authentication_started', new PasskeyAuthenticationStartedEvent(correlationId, userId, challenge.id));

    return options;
  }

  async verify(userId: string, response: any, correlationId: string): Promise<boolean> {
    const challengeRecord = await prisma.passkeyChallenge.findFirst({
      where: { userId, type: 'AUTHENTICATION' },
      orderBy: { createdAt: 'desc' }
    });

    if (!challengeRecord || challengeRecord.expiresAt < new Date()) {
      this.eventEmitter.emit('passkey.auth_failed', new PasskeyAuthenticationFailedEvent(correlationId, userId, 'CHALLENGE_EXPIRED'));
      throw new UnauthorizedException('Challenge expired');
    }

    const passkeyIdStr = response.id;
    const passkey = await prisma.passkeyCredential.findFirst({
      where: { credentialId: passkeyIdStr, userId, status: 'ACTIVE' }
    });

    if (!passkey) {
      this.eventEmitter.emit('passkey.auth_failed', new PasskeyAuthenticationFailedEvent(correlationId, userId, 'CREDENTIAL_NOT_FOUND'));
      throw new UnauthorizedException('Passkey not found or compromised');
    }

    let verification;
    try {
      verification = await verifyAuthenticationResponse({
        response,
        expectedChallenge: challengeRecord.challenge,
        expectedOrigin: ORIGIN,
        expectedRPID: RP_ID,
        authenticator: {
          credentialPublicKey: passkey.publicKey,
          credentialID: Buffer.from(passkey.credentialId, 'base64url'),
          counter: Number(passkey.counter),
          transports: passkey.transports as AuthenticatorTransportFuture[],
        },
      });
    } catch (error: any) {
      this.eventEmitter.emit('passkey.auth_failed', new PasskeyAuthenticationFailedEvent(correlationId, userId, error.message));
      throw new UnauthorizedException(error.message);
    }
    
    type AuthenticatorTransportFuture = "ble" | "cable" | "hybrid" | "internal" | "nfc" | "smart-card" | "usb";

    const { verified, authenticationInfo } = verification;

    if (verified && authenticationInfo) {
      const { newCounter } = authenticationInfo;
      
      // Replay / Clone protection check
      if (newCounter <= Number(passkey.counter) && newCounter > 0) {
        // Potential cloned authenticator
        await prisma.passkeyCredential.update({
          where: { id: passkey.id },
          data: { status: 'COMPROMISED' }
        });
        this.eventEmitter.emit('credential.compromised', new CredentialCompromisedEvent(correlationId, userId, passkey.id, 'COUNTER_REGRESSION'));
        throw new UnauthorizedException('Authenticator cloning detected. Passkey revoked.');
      }

      await prisma.passkeyCredential.update({
        where: { id: passkey.id },
        data: { 
          counter: BigInt(newCounter),
          lastUsedAt: new Date()
        }
      });

      await prisma.passkeyChallenge.deleteMany({ where: { userId, type: 'AUTHENTICATION' } });

      this.eventEmitter.emit('passkey.authenticated', new PasskeyAuthenticatedEvent(correlationId, userId, passkey.id));
      return true;
    }

    throw new UnauthorizedException('Authentication failed');
  }
}
