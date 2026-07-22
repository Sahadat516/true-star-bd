# Audit, Compliance & Governance Platform (Sprint 02.14)

## Overview
A centralized Event-Driven Audit Engine that strictly enforces Immutability and Tamper-Evidence via Cryptographic Hashing. Ensures Enterprise-grade observability of all Identity, Authentication, Token, MFA, Passkey, OAuth, Risk, and Authorization events.

## Architecture Pipeline
1. **Event Interception**: Uses NestJS `EventEmitter2` wildcards (`*.started`, `*.completed`, `*.denied`, `*.succeeded`) to intercept cross-domain lifecycle hooks without injecting Audit logic into pure business domains (Clean Architecture).
2. **Cryptographic Tamper-Evidence**: Generates an `HMAC-SHA256` signature over the payload structure before inserting it into the DB. If a bad actor modifies the database row, `verifyIntegrity()` will fail.
3. **Immutability**: No `UPDATE` or `DELETE` endpoints exist for `AuditEvent`. The application layer strictly enforces Append-Only constraints.
4. **Compliance & Retention**: Supports `CompliancePolicy` and `LegalHold` declarations in the DB for SOC2/GDPR rule generation and automated purges.

## Security Posture (STRIDE)
- **Tampering**: Blocked natively via HMAC signatures on every log. Modifying a row invalidates the signature.
- **Information Disclosure**: `AuditEvent.metadata` captures the payload, but secrets/passwords are never emitted by the Domain Events, thus inherently preventing secret leakage into the audit trail.
- **Repudiation**: Completely mitigated. Every single sensitive operation across the entire Monolith is caught by the wildcard listener and stored with a timestamp, IP, and Correlation ID.
