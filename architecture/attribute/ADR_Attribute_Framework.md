# ADR: Attribute Framework

**Date:** 2026-07-11
**Context:** Sprint 05.1.3

## Decision
The Attribute Framework defines metadata blueprints for products. Attributes are strongly typed via `AttributeType` (e.g., `TEXT`, `JSON`, `MULTI_SELECT`), and validation boundaries explicitly block illegal combinations (e.g., using `RICH_TEXT` as a `Variant`).

## Consequences
- Configuration metadata (`isSearchable`, `isFilterable`, `validationRules`) is stored in JSONB to allow dynamic extension.
- Validation operations inside the aggregate execute entirely in-memory, ensuring the P95 < 20ms validation SLA.
- Actual attribute values bound to products are managed in the Product domain, utilizing these schemas.\n