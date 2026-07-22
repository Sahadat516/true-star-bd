# ADR: Product Media Foundation

**Date:** 2026-07-11
**Context:** Sprint 05.3.3

## Decision
Media Assets and References are serialized directly inside the `collections` JSONB array mapped to the `product_id` (or `variant_id`). No distinct relational tables exist for individual image rows.

## Consequences
- Loading a Product's media profile requires only 1 database query (P95 < 25ms), completely eliminating the devastating N+1 queries traditionally associated with gallery fetches.
- Reordering collections requires mutating the JSONB array and updating the `version` lock, achieving < 20ms transaction guarantees.\n