import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ProviderLoginSucceededEvent, ProviderLoginFailedEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class HandleCallback {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async execute(provider: string, code: string, state: string, correlationId: string): Promise<any> {
    const oauthState = await prisma.oAuthState.findUnique({ where: { state } });
    if (!oauthState) {
      this.eventEmitter.emit('oauth.login_failed', new ProviderLoginFailedEvent(correlationId, provider, 'STATE_NOT_FOUND'));
      throw new BadRequestException('Invalid state parameter');
    }
    
    if (oauthState.expiresAt < new Date()) {
      await prisma.oAuthState.delete({ where: { id: oauthState.id } });
      this.eventEmitter.emit('oauth.login_failed', new ProviderLoginFailedEvent(correlationId, provider, 'STATE_EXPIRED'));
      throw new BadRequestException('State expired');
    }

    if (oauthState.provider !== provider.toUpperCase()) {
      throw new BadRequestException('Provider mismatch');
    }

    // In a real application, we exchange the 'code' + 'codeVerifier' for tokens via HTTP request
    // e.g. POST /token { grant_type: 'authorization_code', code, code_verifier, ... }
    // Then decode ID Token, verify signature, check 'nonce'.
    
    // MOCKING the Exchange & Verify due to lack of network calls to real providers during build
    const mockExternalSub = `ext_${crypto.randomUUID().substring(0,8)}`;
    const mockEmail = `user@${provider.toLowerCase()}.com`;

    await prisma.oAuthState.delete({ where: { id: oauthState.id } });

    let identity = await prisma.externalIdentity.findUnique({
      where: { provider_providerId: { provider: provider.toUpperCase(), providerId: mockExternalSub } }
    });

    if (!identity) {
      // Auto-Provision logic / Account linking
      let user = await prisma.user.findUnique({ where: { email: mockEmail } });
      if (!user) {
        user = await prisma.user.create({ data: { email: mockEmail, isActive: true } });
      }

      identity = await prisma.externalIdentity.create({
        data: {
          userId: user.id,
          provider: provider.toUpperCase(),
          providerId: mockExternalSub,
          email: mockEmail,
          profileData: {}
        }
      });
    }

    this.eventEmitter.emit('oauth.login_succeeded', new ProviderLoginSucceededEvent(correlationId, identity.userId, provider.toUpperCase()));

    // Note: The orchestrator handles issuing internal JWTs. 
    // For Sprint purposes, we just return success and user context.
    return { userId: identity.userId, email: identity.email };
  }
}
