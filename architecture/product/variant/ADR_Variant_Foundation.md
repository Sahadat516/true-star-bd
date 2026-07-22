# ADR: Product Variant Foundation

**Date:** 2026-07-11
**Context:** Sprint 05.3.2

## Decision
Variant attribute selections are serialized into JSONB, but a deterministic SHA256 `combination_hash` is calculated in the Domain and persisted as a direct SQL column.

## Consequences
- The Database engine native UNIQUE constraint `(product_id, combination_hash)` prevents duplicate variants (e.g., trying to create a second "Red, Large" variant for the same T-Shirt).
- Validation runs well under the 20ms threshold.\n