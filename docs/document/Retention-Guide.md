# Document Retention Policy Guide

## Overview
Due to global compliance requirements (e.g. GDPR, CCPA, KYC/AML laws), uploaded verification documents must be held for a minimum statutory period, after which they should be purged.

## Current Policies
- **Tax & Banking Documents**: Must be retained for a strict minimum of **7 years** from the registration date. `archive()` commands will fail before this time.
- **Identity Documents (Passports, National IDs)**: Must be retained for **5 years** post account-closure.
- **Store Certificates & Address Proofs**: Flexible retention, defaults to **3 years**.

## Technical Enforcement
The `DocumentRetentionPolicy` domain service evaluates `createdAt` and the `DocumentCategory` before allowing any state mutations into the `Archived` phase. Once archived, the `StorageProvider` is instructed to move the bytes to cold storage or securely wipe them based on the exact compliance SLA.
