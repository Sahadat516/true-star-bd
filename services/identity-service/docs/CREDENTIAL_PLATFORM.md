# Enterprise Credential Platform

## Overview
This document describes the credential architecture designed to support a multi-modal authentication experience within the Identity Service.

## Supported Credential Types
The system is built on a unified `Credential` base model with a discriminator `type`. Currently supported models:
- **Password** (implemented via `PasswordCredential`)
- Extension points ready for: Passkeys (WebAuthn), OAuth, API Keys, PATs, and Magic Links.

## Hash Migration Strategy
We utilize `argon2id` as the primary hashing algorithm. The `IHashProvider` exposes a `needsRehash(hash)` function. 
During the `VerifyPasswordUseCase`, if a password verifies successfully but requires rehashing (due to updated memory/time parameters or algorithm deprecation), the system automatically re-hashes and persists the new version transparently.

## Timing Attack Protection
All hash comparisons internally delegate to native crypto/argon2 `timingSafeEqual` routines to ensure constant-time verifications.

## Security Notes
- **Memory Cleanup:** Utilizing Buffer memory securely for key handling.
- **Password Policy:** zxcvbn is used to gauge entropy and reject common dictionaries. Requirements dictate min length of 12, forcing character variants.

## Password Lifecycle Diagram
```mermaid
stateDiagram-v2
    [*] --> Active: Created
    Active --> Disabled: Admin or User Disables
    Disabled --> Active: Admin Enables
    Active --> Rotated: User changes password
    Rotated --> Active: New password saved
    Active --> Locked: Max invalid attempts
    Locked --> Active: Admin unlocks / Time expires
```
