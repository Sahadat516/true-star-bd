# ADR 007: Separate Seller Preference Aggregate

## Status
Accepted

## Context
Seller Preferences dictate operational behavior (e.g., auto-accepting orders, vacation mode toggles, AI chat bots). Tying these directly into the main `SellerAggregate` would cause extreme bloat, frequent concurrent write collisions, and a massive monolithic table structure.

## Decision
1. **Aggregate Segregation**: We have created an entirely separate Domain Aggregate root: `SellerPreferenceAggregate`. It maps to a Seller via a 1:1 `sellerId` relation.
2. **Key-Value Categories**: Instead of rigid SQL columns for every new preference toggle, preferences are stored as unstructured Key-Value pairs constrained by a rigid Category system (`PreferenceCategory`).
3. **Versioning & Audit**: This aggregate maintains its own independent `version` counter and `SellerPreferenceHistory` list, completely decoupling preference mutations from core seller lifecycle mutations.
4. **Reserved Keys Policy**: `SellerPreferencePolicy` ensures that systemic preferences injected by the platform (e.g. `platform_fee_tier`) cannot be modified by external seller API payloads.

## Consequences
- Repositories now have to make 2 round trips if a system needs BOTH the seller's core status and their preferences. (This is an acceptable tradeoff for the modularity gained).
- We do not duplicate User-level preferences (like language or UI theme). These are purely B2B Merchant preferences.
