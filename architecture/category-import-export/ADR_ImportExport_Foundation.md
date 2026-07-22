# ADR: Category Import/Export Foundation

**Date:** 2026-07-11
**Context:** Sprint 05.2.4

## Decision
Import/Export pipelines are modeled completely inside a standalone Aggregate. Complex structural items (Mapping profiles, Validation reports containing up to thousands of Conflict identifiers) are serialized into JSONB.

## Consequences
- Physical execution engines (CSV parsers) can fetch the `import_export_jobs` schema, execute asynchronously, and update the JSONB `validation_report` with conflict identifiers without requiring multi-table relational inserts.
- Lifecycle state transitions are strictly governed in-memory (P95 < 50ms) before hitting the disk.\n