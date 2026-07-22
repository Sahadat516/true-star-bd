# ADR: Category Localization Foundation

**Date:** 2026-07-11
**Context:** Sprint 05.2.2

## Decision
Category localizations are separated into their own Bounded Context (Aggregate) keyed by `categoryId`. Translations, RTL mappings, and Fallback configurations are serialized into JSONB.

## Consequences
- Fetching translations requires an additional join or microservice call from the Category Platform, ensuring the base structural queries remain incredibly fast.
- Fallback Resolution latency (P95 < 15ms) is achieved because the entire `fallbackMap` and `localizations` array are loaded simultaneously into memory, preventing iterative N+1 database queries.
- Strict circular-dependency checking inside `FallbackPolicy` prevents infinite loops during resolution.\n