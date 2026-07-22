# Operational Runbook: Product Platform

## 1. System Health Checks
- **Validation Engine Pipeline**: Monitor average execution time. The pipeline SLA is <50ms. High rule payload sizes may trigger slowdowns.
- **Variant Hash Collisions**: Monitor for duplicate `combination_hash` rejections to detect seller integrations attempting to force invalid duplicate items.

## 2. Common Issues
**Issue:** Product displays as NOT `is_publish_ready` despite passing visual inspection.
**Resolution:** Verify the `ValidationReport` stored in the `product_validations` table. A hidden `SeverityLevel.BLOCKER` rule (such as missing dimensional weights) will explicitly flip the boolean.

**Issue:** Unable to assign Primary Image.
**Resolution:** Ensure the image exists within the active `MediaCollection`. The `MediaPolicy` enforces that primary markers can only exist on pre-registered assets.\n