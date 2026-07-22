# Enterprise Token Platform (Sprint 02.6)

## Overview
A secure, scalable token orchestrator capable of managing stateless JWT Access Tokens and stateful, rotatable Refresh Tokens.

## Refresh Token Rotation Strategy
Refresh Tokens are long-lived, single-use, opaque strings that are cryptographically hashed before hitting the `refresh_tokens` table. 

If an attacker steals a Refresh Token, our system employs **Token Family Tracking** and **Replay Detection**:
1. An attacker and the victim both possess Refresh Token `A`.
2. Attacker uses `A`, receives Access `B` and Refresh `C`. `A` is marked `isUsed = true`.
3. Victim attempts to use `A`. The system detects `isUsed === true`.
4. A **Replay Attack** is flagged. The entire `TokenFamily` is marked `isCompromised = true`, and all derived tokens (`C`) are immediately revoked. Both attacker and victim are forced to re-authenticate (login).

## JWT Architecture
- **Access Tokens**: Short-lived (15m), self-contained via signatures.
- **Revocation**: If an Access Token must be killed early, its `jti` (JWT ID) is written to the `revoked_tokens` table (checked via the `/auth/token/introspect` endpoint for inter-service communication).
- **Algorithm**: Abstraction prepared for ES256/RS256 asymmetric signatures to allow API gateways to verify without the private key.

## Sequence Diagram
```mermaid
sequenceDiagram
    participant C as Client
    participant T as TokenController
    participant W as RotateRefreshToken
    participant DB as Prisma
    participant E as EventBus

    C->>T: POST /auth/token/refresh (rawToken)
    T->>W: execute()
    W->>W: hashToken(rawToken)
    W->>DB: findUnique(tokenHash)
    alt Token isUsed == true
        W->>DB: update TokenFamily (isCompromised=true)
        W->>E: emit(RefreshReplayDetected)
        W-->>T: 401 Unauthorized
    else Valid Token
        W->>DB: update(isUsed=true)
        W->>DB: Issue new Refresh Token
        W->>W: signAsync(JWT Access Token)
        W->>E: emit(TokenRotatedEvent)
        W-->>T: { accessToken, refreshToken }
        T-->>C: 200 OK
    end
```
