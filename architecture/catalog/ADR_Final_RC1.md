# ADR: Catalog Foundation Integration RC1

**Date:** 2026-07-11
**Context:** Sprint 05.1.5 Final Integration

## Decision
Categories, Attributes, and Taxonomy operate inside the Catalog bounded context but enforce decoupling via identifiers (e.g. Taxonomy strictly stores `categoryId` and `attributeCode`, not the aggregates themselves). JSONB storage has been universally adopted for configurations.

## Consequences
- No database-level cascading operations across sub-domains; deletion relies entirely on Domain Events (soft deletes propagate asynchronously).
- Validation SLAs (<25ms) are strictly maintained through memory-level constraint verifications on JSON payloads.\n