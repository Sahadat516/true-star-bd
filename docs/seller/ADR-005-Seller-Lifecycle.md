# ADR 005: Seller Lifecycle Engine

## Status
Accepted

## Context
As the Seller domain expands to include Verification (KYC), Trust engines, and automated risk scoring, the state of a seller account will frequently change. We need a deterministic, heavily audited, and bulletproof way to govern these state transitions without duplicating logic across services.

## Decision
1. **State Machine (`SellerStateMachine`)**: A static transition matrix defines exact allowed paths (e.g., `Draft -> PendingVerification -> Active`).
2. **Transition History**: Every transition is mapped to a `SellerTransitionHistory` object embedded within the aggregate. This captures the `actor`, `reason`, `correlationId`, and timestamps.
3. **Aggregate Versioning**: To prevent concurrency issues (Lifecycle Conflict), every transition increments the Aggregate's internal `version`. The database utilizes this for Optimistic Locking.
4. **Lifecycle Application Layer**: Specialized use cases (`ActivateSeller`, `SuspendSeller`) handle fetching, commanding the aggregate, and persisting, keeping the domain entirely unaware of the database infrastructure.

## Consequences
- Bypassing the state machine by manually setting `status` will fail tests and lose audit history.
- The `SellerTransitionHistory` array within the aggregate could grow infinitely in a highly volatile account. If an account has hundreds of transitions, we may need to introduce Event Sourcing or paginate history at the infrastructure layer in the future. Currently, this fits well within standard memory limits.
