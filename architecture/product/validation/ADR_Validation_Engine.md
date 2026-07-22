# ADR: Product Validation Engine

**Date:** 2026-07-11
**Context:** Sprint 05.3.4

## Decision
Validation definitions (Rules) and their execution outputs (Reports) are serialized together in a JSONB document uniquely mapped to the `target_id` (Product/Variant).

## Consequences
- Prevents database bloat typically caused by tracking individual rule executions across relational tables.
- Storing the `RuleSet` alongside the `ValidationReport` guarantees exact reproducibility—auditors can see exactly which rules passed/failed for a specific report instance.
- Safely meets the < 40ms Write SLA for storing comprehensive validation telemetry.\n