# ADR: Product Platform Integration RC3

**Date:** 2026-07-11
**Context:** Sprint 05.3.5 Final Integration

## Decision
The Product Platform operates using loose coupling via Foreign Keys to `product_id` and `variant_id` without enforcing hard relational locks at the database transaction level across aggregate boundaries.

## Consequences
- Operations like uploading an image or executing a validation rule do not issue write locks on the core Product tables.
- Downstream orchestration is explicitly managed by the Application Layer emitting Domain Events rather than Database triggers.\n