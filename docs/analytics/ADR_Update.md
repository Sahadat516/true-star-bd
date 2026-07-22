# ADR: Reputation Analytics Foundation

**Date:** 2026-07-11
**Context:** Sprint 04.4.4 (Updated)

## Decision
Implemented the Reputation Analytics Foundation focusing on `MetricsSnapshot` and `TrendAnalysis` entities. Historical data is structured as immutable snapshots attached to an `AnalyticsAggregate`. 

## Consequences
- Requires storage capable of appending large quantities of snapshots, separated into an `analytics_snapshots` table.
- Trend calculation is handled synchronously during snapshot update.
- Future AI signals and sentiment metrics are supported as open schemas (JSONB).\n