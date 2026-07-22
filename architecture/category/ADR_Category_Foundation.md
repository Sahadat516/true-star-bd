# ADR: Category Foundation

**Date:** 2026-07-11
**Context:** Sprint 05.1.2

## Decision
Implemented an infinite depth category tree using the materialized path pattern (Path resolution: `/parent/child/grandchild`). This allows for highly performant read operations (P95 < 40ms) when fetching deep subtrees by utilizing B-tree or GIN index prefix matching natively in SQL.

## Consequences
- Move operations are more expensive as they require regenerating paths for the moved node and all its descendants. 
- Strict domain validation enforced on `move()` to prevent circular hierarchies.
- Unique constraints applied directly to the `path` column at the database level.\n