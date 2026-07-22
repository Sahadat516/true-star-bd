# ADR: Seller Operations Foundation

**Date:** 2026-07-11
**Context:** Sprint 04.5.1

## Decision
Implemented the Seller Operations Foundation specifically to manage seller workspace configurations, dashboard widgets, and UI preferences. Core domain enforces one operations profile per seller using `OperationsPolicy.validateOneProfilePerSeller`.

## Consequences
- Widget data is serialized into JSONB structures within `workspace_config`.
- `DashboardConfiguration` is kept isolated inside the workspace for future multi-workspace extension.
- AI Assistant and Automation Centers are reserved schema properties for subsequent sprints.\n