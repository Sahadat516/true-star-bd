# Operational Runbook: Advanced Category Platform

## 1. System Health Checks
- **Localization Fallback Depth**: Monitor the depth of recursive locale lookups. High depth signifies missing translations and can breach the <15ms resolution SLA.
- **Import/Export JSONB Size**: `ValidationReport` payloads inside `import_export_jobs` can grow large. Monitor RAM limits on DB nodes handling heavy GIN index writes.
- **Canonical Unique Violations**: Monitor `DuplicateCanonicalUrl` faults globally to catch PIM synchronization bugs pushing duplicate routes.

## 2. Common Issues
**Issue:** Category refuses to transition to `PUBLISHED`.
**Resolution:** Verify `approval_state` in `category_platforms`. Governance dictates it must be `APPROVED` before publication can trigger.

**Issue:** Job Lifecycle Violation on Export.
**Resolution:** Ensure jobs are strictly walked through `QUEUED` -> `VALIDATING` -> `VALIDATED` -> `RUNNING`. Direct leaps are blocked natively.\n