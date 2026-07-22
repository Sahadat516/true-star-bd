# ADR 003: Seller Domain Foundation

## Status
Accepted

## Context
We need to initialize the Seller Domain to manage merchant profiles, lifecycles, and configuration. The system demands that a `User` can have exactly one `Seller` account, and that `slugs` are globally unique for storefront discovery. We also require an auditable trail of all seller configuration changes.

## Decision
1. **Aggregates & Lifecycle**: We are creating a `SellerAggregate` root, governed by a strict state machine (`SellerLifecycle`) to prevent invalid states (e.g., bypassing `PendingActivation`).
2. **Database Schema**: 
   - We utilize a `user_id` UNIQUE constraint to guarantee one-to-one mapping.
   - We utilize a `version` column for optimistic locking to prevent race conditions during updates.
   - We are introducing a `seller_audit` table immediately to ensure every action is immutable and logged.
3. **Soft Deletes**: Implementing a `deleted_at` timestamp. Once archived, seller data remains intact for compliance.
4. **Events**: Internal Domain Events (`SellerCreated`, `SellerActivated`) will be collected on the aggregate, ready to be dispatched via the Outbox pattern.

## Consequences
- Developers must use the `SellerRepository` to persist the aggregate; bypassing it invalidates the optimistic lock and audit trail.
- State transitions must be performed via explicit aggregate methods (`seller.activate()`), not property assignment.
