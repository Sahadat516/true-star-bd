# ADR: Seller Dashboard Foundation

**Date:** 2026-07-11
**Context:** Sprint 04.5.2

## Decision
Extracted Dashboard responsibilities strictly into `seller-dashboard` domain, preventing layout logic from bloat within `seller-operations`. Validations operate recursively across Layouts -> Sections -> Widgets.

## Consequences
- Widgets are stored as JSONB array structures. 
- Validation logic blocks duplicate widgets via Set iterations over `widgetId` across all sections.
- Strict P95 SLAs (<50ms Dashboard Load) necessitate loading the entire `DashboardAggregate` with zero N+1 relational queries.\n