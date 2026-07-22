# ADR: Operations Platform Integration RC5

**Date:** 2026-07-11
**Context:** Sprint 04.5.5 Final Integration

## Decision
All operational subdomains have been structurally integrated using asynchronous event streams. Each domain holds its independent read/write models optimizing for specific SLAs (e.g., <30ms query latencies for Inbox by indexing `inbox_id`).

## Consequences
- N+1 database queries are structurally avoided via JSONB document storage.
- External systems must parse specific Event schemas (e.g., `DashboardUpdated`) to trigger asynchronous cache invalidation.
- API REST Endpoints are assumed to map 1:1 with Application Layer handlers.\n