# Multi-Factor Authentication Platform (Sprint 02.9)

## Overview
A flexible MFA orchestration engine. Currently implements RFC 6238 TOTP and Single-Use Recovery Codes, with architectural extensibility for SMS, Email OTP, and WebAuthn.

## Enrollment Workflow
1. **Start**: `POST /auth/mfa/enroll` generates an AES-256-GCM encrypted TOTP secret and returns an `otpauth://` URI. The `MfaMethod` state is `PENDING_ENROLLMENT`.
2. **Verify**: `POST /auth/mfa/verify` verifies the user's first generated code. If successful, state transitions to `ACTIVE` and the engine immediately executes `GenerateRecoveryCodes`, returning a batch of 10 cryptographically random codes.
3. **Backup Codes**: The 10 backup codes are hashed (SHA-256) into the `recovery_codes` table. The raw codes are returned to the user *once*. 

## TOTP Strategy
- Handled via `otplib` with a strictly enforced drift window of `1` step (30 seconds backward/forward tolerance) to mitigate clock sync issues while preventing extended replay windows.
- Secrets are encrypted at rest using a symmetric key (KMS placeholder), guaranteeing that a standard database leak does not immediately yield access to users' TOTP generators.

## Threat Model (STRIDE)
- **Spoofing**: Defeated via cryptographically robust TOTP generation (AES-GCM encryption at rest).
- **Tampering**: AES-256-GCM includes an Auth Tag ensuring the encrypted TOTP secrets cannot be altered in the database without failing decryption.
- **Repudiation**: `MfaAttempt` traces all verifications, binding the success/failure state to specific `methodId` logs.
- **Information Disclosure**: `GET /auth/mfa/status` only returns active method IDs and timestamps, never the secret or recovery codes. Recovery codes are returned only exactly upon generation/regeneration.
- **Elevation of Privilege**: Disabling an MFA method forces the `status` to `DISABLED` and completely purges the `encryptedSecret` payload from the record to prevent re-activation via database manipulation.
