import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import * as crypto from 'crypto';
import { OAuthAuthorizationStartedEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class StartAuthorization {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async execute(provider: string, correlationId: string): Promise<string> {
    const config = await prisma.providerConfiguration.findUnique({ where: { provider: provider.toUpperCase() } });
    if (!config || !config.isActive) {
      throw new NotFoundException('Provider not configured or inactive');
    }

    // PKCE Generation (RFC 7636)
    const codeVerifier = crypto.randomBytes(32).toString('base64url');
    const codeChallenge = crypto.createHash('sha256').update(codeVerifier).digest('base64url');
    
    // State and Nonce
    const state = crypto.randomBytes(16).toString('base64url');
    const nonce = crypto.randomBytes(16).toString('base64url');

    const redirectUri = `http://localhost:3000/auth/oauth/${provider.toLowerCase()}/callback`;

    await prisma.oAuthState.create({
      data: {
        state,
        codeVerifier,
        nonce,
        provider: provider.toUpperCase(),
        redirectUri,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000) // 10 mins
      }
    });

    this.eventEmitter.emit('oauth.authorization_started', new OAuthAuthorizationStartedEvent(correlationId, provider.toUpperCase()));

    // Construct OIDC / OAuth 2.1 authorization URL
    // Hardcoded authorization_endpoint for simplicity, in reality fetched from discoveryUrl
    let authEndpoint = 'https://accounts.google.com/o/oauth2/v2/auth'; 
    if (provider.toUpperCase() === 'GITHUB') authEndpoint = 'https://github.com/login/oauth/authorize';

    const url = new URL(authEndpoint);
    url.searchParams.append('client_id', config.clientId);
    url.searchParams.append('redirect_uri', redirectUri);
    url.searchParams.append('response_type', 'code');
    url.searchParams.append('scope', config.scopes.join(' '));
    url.searchParams.append('state', state);
    url.searchParams.append('nonce', nonce);
    url.searchParams.append('code_challenge', codeChallenge);
    url.searchParams.append('code_challenge_method', 'S256');

    return url.toString();
  }
}
