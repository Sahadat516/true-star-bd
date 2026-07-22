# Enterprise Authentication Engine (Sprint 02.5)

## Overview
A pipeline-based authentication engine constructed specifically for enumerative resistance, observability, and strict account status validation.

## Constraint Enforcement
- **NO JWTs Issued**: This sprint isolates purely the Identity Verification phase. The pipeline returns an `AuthenticationResult` referencing `nextStep: 'SESSION_INITIALIZATION'`. Session and MFA evaluations will inject into this pipeline in subsequent sprints.
- **Enumeration Resistance**: Bad password, missing account, suspended account, pending verification - **all** return `401 Unauthorized ("Invalid credentials")` directly to the client. Real reasons are logged internally securely inside `AuthenticationAttempt`.
- **Side-channel Mitigation**: The `IHashProvider` continues to mandate constant-time cryptographic equivalence verification via Argon2 underlying binaries.

## Authentication State Flow
```mermaid
stateDiagram-v2
    [*] --> Request_Received
    Request_Received --> Identity_Resolved
    Identity_Resolved --> Status_Checked
    Status_Checked --> Credential_Verified
    Credential_Verified --> Success
    
    Identity_Resolved --> Masked_Failure : User not found
    Status_Checked --> Masked_Failure : Account Suspended/Locked
    Credential_Verified --> Masked_Failure : Password Mismatch
    Masked_Failure --> [*] : 401 Unauthorized
    Success --> [*] : AuthenticationResult (Next: SESSION)
```

## Architecture Sequence
```mermaid
sequenceDiagram
    participant C as Client
    participant API as AuthController
    participant W as AuthWorkflow
    participant E as EmailService
    participant DB as Prisma
    participant H as HashProvider
    participant B as EventBus

    C->>API: POST /auth/login
    API->>W: execute()
    W->>B: emit(AuthenticationStarted)
    W->>E: normalize(email)
    W->>DB: findUnique(email)
    alt Status Check Failed
        W->>DB: logAttempt(STATUS_LOCKED)
        W->>B: emit(AuthenticationRejected)
        W-->>API: throw 401
    end
    W->>H: verify(password, hash)
    alt Hash Matches
        W->>DB: logAttempt(SUCCESS)
        W->>B: emit(AuthenticationSucceeded)
        W-->>API: AuthenticationResult
        API-->>C: 200 OK
    else Hash Mismatch
        W->>DB: logAttempt(INVALID_CREDENTIAL)
        W->>B: emit(AuthenticationFailed)
        W-->>API: throw 401
    end
```

## Recovery Strategy
- **Locked Accounts**: `AuthenticationAttempt` tracking provides the substrate for Account Lockout strategies. Future lockout engines will monitor these failed attempts grouped by IP or User ID and transition the user's `accountStatus` to `LOCKED`, shutting down further pipeline penetration dynamically.
