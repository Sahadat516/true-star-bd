# ADR: Product Platform Foundation

**Date:** 2026-07-11
**Context:** Sprint 05.3.1

## Decision
The `ProductAggregate` isolates core product definitions from Offers/Listings. Uniqueness for SKUs is enforced at the DB level composite `(seller_id, sku)`, and `slug` uniqueness is strictly global.

## Consequences
- Prevents database deadlocks when inserting large catalogs.
- P95 latency requirements (<25ms read, <40ms write) are satisfied by elevating `sku`, `slug`, `category_id`, and `catalog_id` out of JSONB and indexing them directly in PostgreSQL.\n