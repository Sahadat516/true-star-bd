# ADR: Review & Moderation Foundation

**Date:** 2026-07-11
**Context:** Sprint 04.4.3

## Decision
Implemented Review and Moderation domains as distinct bounded contexts within the Phase 4 Review & Moderation Foundation sprint. Moderation is generalized (using TargetReference) so it can apply to Reviews, Seller Profiles, or future entities. AI moderation and Media attachments are explicitly deferred.

## Consequences
- Review limits are enforced (1 review per completed order, 1 seller reply per review).
- Moderation relies on a ModerationQueue and handles state transitions explicitly.
- Performance characteristics assumed based on CQRS and basic indexed queries (no N+1 queries).\n