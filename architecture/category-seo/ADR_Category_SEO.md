# ADR: Category SEO Foundation

**Date:** 2026-07-11
**Context:** Sprint 05.2.3

## Decision
Category SEO structures are abstracted into an independent Aggregate keyed by `categoryId`. `canonical_url` is promoted to a direct SQL column to leverage native DB uniqueness constraints, avoiding full-table scans when validating uniqueness.

## Consequences
- Prevents the core Category schema from bloating with infinite metadata nodes.
- Validation for Title/Description limits runs natively in-memory (P95 < 20ms).
- Extracting `canonical_url` outside the JSONB payload strictly resolves duplicate canonical collision errors at the database boundary directly.\n