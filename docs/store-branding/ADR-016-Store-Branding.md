# ADR 016: Store Branding Segregation

## Status
Accepted

## Context
A Store needs a visual identity (Logos, Palettes, Typography). Embedding this heavily unstructured and frequently updated data directly into the core `StoreAggregate` would cause constant churn on the store's primary lifecycle audit trail, creating bloated DB rows and mixing operational changes with cosmetic changes.

## Decision
1. **Isolated Sub-Domain**: Created `StoreBrandAggregate` independently of `StoreAggregate`. It is linked 1:1 via a unique constraint on `store_id`.
2. **Abstract Asset References**: The domain does not concern itself with CDNs, URLs, or Image Processing. It only stores `StorageReference` strings. 
3. **Cosmetic Versioning**: Cosmetic changes (updating a brand color) spin up a new row in `store_branding_versions` instead of polluting the core operational store history.

## Consequences
- Requires the Frontend application to orchestrate calls to `Store Platform` and `Branding Platform` concurrently to paint the Store profile for a user, or we build a Read-Model / Materialized View for performance in Phase 3.3.
