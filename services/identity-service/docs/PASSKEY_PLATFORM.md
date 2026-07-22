# WebAuthn / Passkey Platform (Sprint 02.10)

## Overview
Enterprise implementation of FIDO2/WebAuthn using `@simplewebauthn/server`. Completely passwordless authentication built to interface precisely with the enterprise pipeline.

## Workflows
1. **Registration**:
   - Generates `PublicKeyCredentialCreationOptions` bound to `RP_ID`.
   - The challenge is cryptographically secured via `PasskeyChallenge` table with a strict 5-minute TTL.
   - Saves Public Key, Counter, and Transport arrays upon successful client attestation.
2. **Authentication**:
   - Generates `PublicKeyCredentialRequestOptions`.
   - Evaluates signature against stored Public Key.
   - Validates **Counter Regression** to inherently prevent Authenticator cloning/replay attacks.
   
## Domain Cleanliness
The Passkey Engine is fundamentally ignorant of JWTs or Sessions. It purely evaluates `FIDO2` mathematical correctness and returns `true` or throws an `Exception`. The overarching `Authentication Orchestrator` handles intercepting the `true` output and issuing standard Access/Refresh Tokens.

## Security Controls (STRIDE)
- **Spoofing**: Defeated via Hardware-backed asymmetric cryptography (User presents private key signature, Server checks via public key).
- **Tampering**: All Origin and RP ID assertions are validated against strict environment constants.
- **Repudiation**: Counters incrementally track device usages. `PasskeyChallenge` ensures challenges are single-use.
- **Elevation of Privilege**: Cloned devices attempting to authenticate with a backwards counter immediately trigger a `COMPROMISED` credential lockout and emit a `CredentialCompromisedEvent` for SOC monitoring.
