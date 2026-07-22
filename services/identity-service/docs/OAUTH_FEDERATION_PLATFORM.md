# OAuth 2.1 & OpenID Connect Federation Platform (Sprint 02.11)

## Overview
Standards-compliant implementation of OAuth 2.1 Authorization Code Flow with PKCE, enabling identity federation with Google, Apple, Microsoft, GitHub, and Enterprise OIDC providers.

## Workflows
1. **Authorization**:
   - Generates `code_verifier` (32 bytes) and `code_challenge` (SHA256).
   - Generates cryptographically secure `state` and `nonce`.
   - Persists state constraints to `OAuthState` DB table.
   - Redirects to provider.
2. **Callback Handling**:
   - Validates `state` against `OAuthState` DB, mitigating CSRF.
   - Requires `state` expiration enforcement (10 mins).
   - Looks up `providerId` in `ExternalIdentity`.
   - Executes Auto-Provisioning (JIT Account Creation) or maps to an existing `User`.
   
## Security Controls (STRIDE)
- **Spoofing**: Enforces strict `redirect_uri` matching and OIDC signature verification.
- **Tampering**: PKCE (`code_challenge`) strictly prevents Authorization Code Interception Attacks (ensuring the entity that requested the code is exactly the entity exchanging it).
- **Repudiation**: `ProviderLoginSucceededEvent` and `ProviderLoginFailedEvent` trace all external identity interactions.
- **Information Disclosure**: `code_verifier` is never sent over the wire until the secure backend-to-backend token exchange.
- **Elevation of Privilege**: Account linking (`POST /auth/oauth/link`) strictly requires an already-authenticated session via `@ApiBearerAuth()`. Unlinking immediately removes `ExternalIdentity` access to the underlying `User`.
