# ADR 009: Verification Domain Segregation

## Status
Accepted

## Context
Seller accounts require intensive verification (KYC/KYB) before becoming `Active` in the marketplace. Handling these states directly inside the `SellerAggregate` would tightly couple core business logic with compliance/regulatory workflows that change frequently.

## Decision
1. **Bounded Context**: Created an entirely new module `verification/` with its own `VerificationAggregate`.
2. **One-to-One Mapping**: A seller will have exactly 1 active Verification profile, enforced by a database UNIQUE constraint on `seller_id`.
3. **Workflow Ready**: The state machine (Draft -> Submitted -> Approved/Rejected) is designed specifically to interface with future Provider Adapters (e.g. Onfido, Jumio) via the Hexagonal pattern discussed.
4. **Audit Immutability**: All decisions and state transitions are immutably logged in `seller_verification_audit`.

## Consequences
- The Seller Lifecycle Engine must now listen to Integration/Domain Events emitted by the Verification Aggregate (`VerificationApproved`) to flip the Seller's status from `PendingVerification` to `PendingApproval` or `Active`.
