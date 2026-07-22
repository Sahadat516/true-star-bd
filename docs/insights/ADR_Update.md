# ADR: Seller Insights Foundation

**Date:** 2026-07-11
**Context:** Sprint 04.5.4

## Decision
Abstracted insights metrics into an append-only snapshot model tailored for read queries (P95 <30ms). Trend computation operates synchronously on the `TrendAnalyzer` by parsing the snapshots array. Advanced BI visualization and Machine Learning integration are intentionally omitted and deferred to future operational iterations.

## Consequences
- Requires storage capable of appending large quantities of snapshots.
- Future analytics workloads (Forecasts, AI goals) are structurally isolated via `RecommendationPlaceholder`.
- `seller_insights` table indexes enforce 1:1 constraints between a Seller and an Insights Profile.\n