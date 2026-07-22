# Password & Account Recovery Platform (Sprint 02.8)

## Overview
A secure, idempotent, and enumeration-resistant recovery engine. Currently implementing Email workflows, architected to support SMS or Admin-overrides in the future via `type` differentiation.

## Workflow Rules
1. **Enumeration Resistance**: `POST /auth/password-recovery/request` ALWAYS returns `202 Accepted` immediately, regardless of whether the email exists.
2. **Replay Protection**: `RecoveryToken` is Single-Use. Transitioning from `REQUESTED` -> `VERIFIED` prevents the token from being verified multiple times.
3. **Session Purge Hook**: When the password is successfully reset, an orchestration call is made to `LogoutSession.executeGlobal()`, and all `TokenFamily` states are flagged as compromised, forcibly ejecting the user across all devices instantly.
4. **Token Storage**: Raw tokens (48 byte cryptographically random base64url strings) are NEVER stored in the database. They are hashed via SHA-256 (constant-time equivalent checking during unique index lookups).

## Component Architecture
- **RequestRecovery**: Manages idempotency (canceling old requests). Generates tokens.
- **VerifyRecovery**: Performs lookup. Emits `RecoveryVerifiedEvent`. Logs the attempt via `RecoveryAttempt`.
- **ResetPassword**: Executes the transaction. Injects `PasswordPolicy` to re-validate constraints. Invokes `IHashProvider` to generate Argon2id hashes. Kills sessions.

## Security Controls (STRIDE)
- **Spoofing**: Email links enforce possession of the inbox. 
- **Tampering**: Tokens are opaque, high-entropy, and unguessable.
- **Repudiation**: `RecoveryAttempt` traces every IP and UserAgent associated with verification attempts, allowing for fraud analysis if an inbox is hijacked.
- **Information Disclosure**: Timing attacks mitigated by generic error throwing. Enumeration mitigated by 202 responses.
- **Denial of Service**: `updateMany` to cancel pending tokens ensures no DB bloat per user.
- **Elevation of Privilege**: Reset acts explicitly on the `userId` tied to the `tokenHash`.

## ER Diagram (Prisma)
```mermaid
erDiagram
  User ||--o{ RecoveryRequest : "initiates"
  RecoveryRequest ||--o{ RecoveryAttempt : "tracks"
  RecoveryRequest {
    string id
    string status
    string type
    string tokenHash
    datetime expiresAt
  }
  RecoveryAttempt {
    string ipAddress
    boolean isSuccessful
  }
```
