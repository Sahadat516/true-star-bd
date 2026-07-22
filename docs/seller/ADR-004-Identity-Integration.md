# ADR 004: Seller Identity Integration

## Status
Accepted

## Context
The Seller Domain requires strict correlation to existing User identities to prevent fraud and ensure data integrity. However, tightly coupling the `Seller` domain directly to the `Identity` database tables violates Clean Architecture and restricts our ability to scale or separate these services in the future.

## Decision
1. **Domain Contracts**: We have introduced `contracts/IdentityContracts.ts`. The Seller domain will ONLY interact with these interfaces (`IdentityLookupContract`, `UserStatusContract`). The actual implementation of these contracts will be injected by the infrastructure layer, maintaining strict domain isolation.
2. **Immutability**: Seller Ownership is strictly immutable (`SellerOwnershipPolicy`). A seller cannot be transferred to a new `userId`.
3. **Application Services**: Coordinated through `RegisterSeller` to prevent duplicate database lookups (adhering to the P95 < 80ms budget constraint).

## Consequences
- A mapping layer (infrastructure adapter) must be written later to wire the `IdentityContracts` to either gRPC, internal APIs, or directly to the Auth module's exported services.
- The Seller database strictly uses `user_id` as a reference UUID without any foreign keys connecting across physical database boundaries.
