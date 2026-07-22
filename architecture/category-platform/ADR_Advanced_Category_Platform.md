# ADR: Advanced Category Platform Foundation

**Date:** 2026-07-11
**Context:** Sprint 05.2.1

## Decision
The core Category Foundation (Sprint 05.1.2) is kept mathematically pure as a structural Materialized Path tree. All operational logic (Governance, Approvals, SEO hooks, Localization hooks) is segregated into this `CategoryPlatformAggregate`, mapped 1:1 via `categoryId`.

## Consequences
- Operations like moving nodes in the tree remain extremely fast as they do not require updating SEO, Localization, or Governance records.
- Approvals block Publication dynamically; enforced entirely in-memory via `CategoryPolicyEngine` before database transactions, guaranteeing P95 validation < 20ms.\n