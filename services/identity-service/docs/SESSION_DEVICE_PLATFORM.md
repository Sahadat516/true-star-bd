# Enterprise Session & Device Platform (Sprint 02.7)

## Overview
A unified CQRS-driven module orchestrating Device Trust mapping and Session Lifecycle boundaries. Devices are implicitly registered upon login and uniquely identified via frontend fingerprints. Sessions map 1:1 with Token Families from the Token Platform.

## C4 Context Diagram
```mermaid
C4Context
  title System Context: Session & Device Platform
  Person(user, "User", "A customer of the platform")
  System(auth, "Authentication Engine", "Validates Credentials")
  System_Ext(tokens, "Token Platform", "Issues JWTs/Refresh Tokens")
  System(sessions, "Session & Device Platform", "Manages state, revocation, and timeouts")
  
  Rel(user, auth, "Logs in")
  Rel(auth, sessions, "Creates session & registers device")
  Rel(sessions, tokens, "Links TokenFamily to Session")
  Rel(user, sessions, "Revokes specific devices/sessions")
```

## Threat Model (STRIDE)
- **Spoofing**: Mitigated via abstract `DeviceFingerprint` and `DeviceId` tracking. If a user's JWT is stolen, the Session engine identifies anomalies if the JWT connects from an untrusted `DeviceId`.
- **Tampering**: All Session boundaries (`expiresAt`) are evaluated server-side.
- **Repudiation**: `SessionAudit` (implicit via Events & Prisma TTL) traces Revocations back to the actor (Global Logout vs Admin Kills).
- **Information Disclosure**: `/sessions` API only returns `userAgent` and `ipAddress`. Raw device signatures/fingerprints are isolated internally.
- **Denial of Service**: Max session limits (e.g. 10 per user) must be enforced at the gateway/orchestrator level to prevent database stuffing.
- **Elevation of Privilege**: Device trust abstraction (`TrustedDevice`) prevents new/unknown devices from performing high-risk actions (e.g., password changes) without MFA step-up.

## State Diagram
```mermaid
stateDiagram-v2
    [*] --> ACTIVE: Created on Login
    ACTIVE --> IDLE: No activity for 15m
    IDLE --> ACTIVE: Activity detected
    ACTIVE --> EXPIRED: Absolute timeout (30 days)
    IDLE --> EXPIRED: Absolute timeout (30 days)
    ACTIVE --> REVOKED: External kill (Admin/Global)
    ACTIVE --> LOGGED_OUT: User initiates logout
    EXPIRED --> [*]
    REVOKED --> [*]
    LOGGED_OUT --> [*]
```

## Recovery Strategy
- **Session Hijacking Detected**: Trigger `POST /sessions/logout-all`. This fires `SessionRevokedEvent` globally, cascading into the Token Platform which mass-marks the `TokenFamily` as `isCompromised=true`.
