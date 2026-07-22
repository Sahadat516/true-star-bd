# ADR: Notifications & Activity Center Foundation

**Date:** 2026-07-11
**Context:** Sprint 04.5.3

## Decision
Notifications and Activities have been logically split into two separate domains (`seller-notifications` and `seller-activity`). Delivery integrations (Email, SMS) are strictly decoupled and deferred. 

## Consequences
- The activity timeline ensures chronological descending sorting implicitly via domain policy.
- Performance indexes added directly in migration scripts to fulfill P95 SLA for inbox (<30ms) and timeline (<40ms) lookups.
- Delivery logic is left to a separate integration layer in the future.\n