# Release Checklist: Seller Foundation (RC1)

## 1. Domain Checks
- [x] Seller Lifecycle Engine strict enforcement verified.
- [x] Seller Status and Availability Matrix verified.
- [x] Settings and Preferences strictly segregated.
- [x] Immutable fields (e.g., Tax ID, Legal Name) protected via Policies.

## 2. Testing
- [x] Aggregate Unit Tests passing.
- [x] E2E Smoke Tests passing.
- [x] Invalid transition negative cases passing.

## 3. Database
- [x] Migrations written (001_create_seller_table.sql).
- [x] Optimistic Locking columns (`version`) implemented on all models.
- [x] Soft Deletes implemented.

## 4. Documentation
- [x] Architecture Decision Records (ADR 003-008) generated.
- [x] Status & Availability flowcharts (Mermaid) documented.
- [x] Runbook established.

## Sign-off
**Status:** READY FOR NEXT PHASE.
