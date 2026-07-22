# ADR 015: Store Profile Foundation

## Status
Accepted

## Context
A seller on Project Titan can operate storefronts. In Phase 1, `SellerFoundation` managed the identity of the physical person or business. The `StorePlatform` needs to manage the brand identity and the actual storefront profile.

## Decision
1. **Multi-Store Bound**: Stores are their own independent Aggregates holding a `sellerId` FK. This fundamentally decouples Store branding from Seller Identity, permitting N-number of stores per seller.
2. **Global Slug Integrity**: Slugs (`my-cool-store`) are used in URLs. The database schema enforces a `UNIQUE` constraint on slugs globally across all sellers to prevent collision on `projecttitan.com/[slug]`.
3. **Store Versioning**: Any update to the Store Profile or State creates a new entry in `store_versions` to maintain a strict audit log of brand changes over time.

## Consequences
- Requires the application layer (`CreateStore`) to evaluate `StoreEligibilityPolicy` to restrict Sellers to 1 store for Release 1, but this can easily scale when dynamic subscription rules drop in Release 2.
