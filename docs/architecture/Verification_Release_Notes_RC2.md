# Release Notes: Seller Verification RC2

## Overview
Phase 2 completes the Seller Verification Pipeline, introducing 6 isolated sub-domains strictly orchestrating the KYC/KYB flow for Project Titan.

## Features Finalized
- **Individual KYC / Business KYB**: Isolated PII/Corporate aggregates with forced encryption structs (`EncryptedData`).
- **Verification Documents**: Metadata tracking and `StorageReference` abstraction layer preventing duplicate uploads via SHA-256 checksums.
- **Workflow Engine**: Idempotent, checkpoint-driven state machine orchestrating the Verification pipeline.
- **Manual Review & Compliance**: Split pipelines for human SLA queues (Review) vs automated rules engines (Compliance).

## Breaking Changes
- `VerificationStatus` inside Phase 1 `SellerAggregate` is now driven entirely by Domain Events emitted from the `VerificationWorkflowEngine`. Standard CRUD updates to seller status are locked out pending workflow resolution.
