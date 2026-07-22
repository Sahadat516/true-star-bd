# ADR 008: Seller Settings Segregation

## Status
Accepted

## Context
While Seller Preferences control *behavior* (e.g. AI bots, vacation mode), Seller Settings control hard *business configurations* (e.g. Tax IDs, Webhook URLs, localized timezone). These configurations are often critical to compliance and third-party integrations.

## Decision
1. **Aggregate Segregation**: We created `SellerSettingsAggregate` completely distinct from `SellerPreferenceAggregate`. 
2. **Immutable Reserved Keys**: Settings like `compliance_tax_id` or `kyc_verified_timestamp` are strictly reserved via `SellerSettingsPolicy`. These are injected by the compliance/identity pipeline and cannot be mutated by standard API PATCH requests from the seller.
3. **Patching over Full Replacements**: `PatchSettings` functionality exists to allow Partial Updates (UPSERTs), which is crucial for large configuration arrays.
4. **Versioning**: An independent version counter exists here to drive optimistic locking against concurrent API configuration changes.

## Consequences
- The platform now has 3 distinct Domain Aggregates attached to a Seller (`SellerAggregate`, `SellerPreferenceAggregate`, and `SellerSettingsAggregate`). This ensures absolute lock granularity and scales horizontally perfectly, at the slight expense of requiring GraphQL or a BFF (Backend-For-Frontend) to aggregate this data for UI clients.
