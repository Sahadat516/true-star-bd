# ADR: Taxonomy Foundation

**Date:** 2026-07-11
**Context:** Sprint 05.1.4

## Decision
Taxonomy acts as the mapping engine connecting Categories to Attributes. Due to the high variability of classification rules, synonyms, and templates, the entire `TaxonomyDefinition` is serialized as a heavily validated JSONB payload bound 1:1 to a `categoryId`.

## Consequences
- Validation latency is kept strictly < 25ms by performing set validations iteratively in-memory.
- GIN Indexing on the JSONB structure allows downstream Search indexing tasks to efficiently locate constraints or synonyms.
- Strict Aggregate policies dynamically throw constraint conflict errors before disk writes occur.\n