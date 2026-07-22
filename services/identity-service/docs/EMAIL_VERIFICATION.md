# Enterprise Email Verification Platform (Sprint 02.4)

## Overview
A production-ready verification framework capable of managing single-use cryptographic tokens. Design enables future porting to SMS, Authenticator apps, and Identity document verifications.

## Token Strategy & Security
- **No Raw Tokens in Database**: Tokens are generated via `crypto.randomBytes()` and immediately hashed via SHA-256 before persistence.
- **Timing Attack Prevention**: Comparing provided tokens against the database hash utilizes `crypto.timingSafeEqual()`.
- **Enumeration Resistance**: Returning standardized HTTP exceptions without revealing if an email exists if unauthorized.
- **Replay & Idempotency**: `VerificationRequest` restricts duplicate pending items, throwing a `409 Conflict` if an active request already covers the user's TTL window.
- **Audit**: Every verification hit is mapped to a `VerificationAttempt` record for strict IP/UserAgent bot tracing.

## State Diagram
```mermaid
stateDiagram-v2
    [*] --> PENDING: Requested
    PENDING --> SENT: Email Dispatched
    SENT --> VERIFIED: Valid Token
    SENT --> EXPIRED: TTL Passed
    SENT --> FAILED: Max Attempts Reached
    SENT --> CANCELLED: New Request Generated
```

## Architecture Sequence
```mermaid
sequenceDiagram
    participant C as Client
    participant V as VerificationWorkflow
    participant T as TokenService
    participant DB as Prisma (Tx)
    participant E as EventEmitter

    C->>V: requestEmailVerification()
    V->>DB: Check for PENDING duplicates
    V->>T: generateSecureToken()
    V->>T: hashToken(raw)
    V->>DB: Store Hashed Token
    V->>E: emit(VerificationSentEvent)
    
    C->>V: verifyEmailToken(token)
    V->>DB: Record VerificationAttempt
    V->>T: verifyToken(raw, hash) (timing-safe)
    V->>DB: Transaction (Update Request, User isActive, AuditLog)
    V->>E: emit(VerificationCompletedEvent)
    V-->>C: 200 OK
```

## Recovery Strategy
- **Token Loss**: Clients can trigger POST `/auth/email-verification/request` repeatedly. The system enforces a Rate Limit (HTTP 429 / Conflict) ensuring users don't spam the email providers, while safely rotating old tokens to CANCELLED/EXPIRED.
