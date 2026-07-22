# ADR: Catalog Foundation

**Date:** 2026-07-11
**Context:** Sprint 05.1.1

## Decision
Created the foundational Catalog Aggregate to act as the root namespace for categories, products, and taxonomies. Enforces strict schema boundaries using JSONB for configuration and metadata to support future Regional and Multi-language permutations dynamically.

## Consequences
- Lifecycle operations (Draft -> Active -> Archived) strictly prevent illegal transitions.
- P95 SLA (<25ms read, <40ms write) maintained by indexing the `reference` column.
- Categories and Products are completely decoupled and will reference `catalog_id` externally.\n