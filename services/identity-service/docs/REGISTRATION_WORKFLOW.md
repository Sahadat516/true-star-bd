# Enterprise Registration Workflow (Sprint 02.3)

## Overview
Registration is designed as a strict orchestrated Saga using NestJS Event Emitters for decoupled domain processing. It is isolated from Login and Session generation to prevent implicit authorization escalation.

## Extensibility 
The `RegistrationWorkflow` orchestrator natively processes `Email + Password` flows. To extend this for `OAuth` or `Passkeys`, the Identity mapping is abstracted allowing future credentials to be tied to the core User atom without duplicating account creation logic.

## Diagram
```mermaid
sequenceDiagram
    participant C as Client
    participant API as AuthController
    participant W as RegistrationWorkflow
    participant E as EmailService
    participant P as PasswordPolicy
    participant DB as Prisma (Tx)
    participant B as EventBus

    C->>API: POST /auth/register
    API->>W: execute()
    W->>B: emit(RegistrationStartedEvent)
    W->>E: normalize() & checkDisposable()
    W->>P: validate(password)
    W->>DB: BEGIN Transaction
    DB->>DB: Insert User
    DB->>DB: Insert Identity
    DB->>DB: Insert Credential & Hash
    DB->>DB: Insert Audit Log
    DB-->>W: COMMIT
    W->>B: emit(VerificationRequestedEvent)
    W->>B: emit(RegistrationCompletedEvent)
    W-->>API: UserRegistrationResponseDto
    API-->>C: 201 Created
```

## Security & Failure Scenarios
- **Idempotency**: `x-idempotency-key` support added for clients facing network retries.
- **Transactional Atomicity**: If Audit logging fails, the User, Identity, and Credentials rollback entirely.
- **Race Conditions**: Relying on DB-level unique constraints for email duplication to prevent double-insert anomalies during high-concurrency POSTing.
