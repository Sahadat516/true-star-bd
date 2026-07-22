# ADR: Advanced Category Platform Integration RC2

**Date:** 2026-07-11
**Context:** Sprint 05.2.5 Final Integration

## Decision
All four advanced category sub-domains map directly via `category_id`. They do not maintain foreign keys against each other to avoid cascading lock contention during heavy asynchronous bulk updates.

## Consequences
- Operations like updating SEO rules or translating a category do not block Governance publishing flows.
- Reading a complete "Rich Category" requires application-level parallel queries (e.g. `Promise.all([getPlatform, getLoc, getSeo])`) which resolve in < 25ms due to primary key and JSONB utilization.\n