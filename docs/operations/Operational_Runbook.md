# Operational Runbook: Seller Operations Platform

## 1. System Health Checks
- **Dashboard Load**: Validate JSONB read performance < 50ms.
- **Activity Stream**: Check index on `seller_reference` + `created_at DESC` for <40ms query execution.
- **Insights Snapshots**: Ensure cron jobs are successfully appending daily arrays without duplication.

## 2. Common Issues
**Issue:** Duplicate widgets rendering on Dashboard.
**Resolution:** This is natively blocked by the domain rules. If it happens, verify version locking (optimistic concurrency).

**Issue:** Notifications taking too long to fetch.
**Resolution:** Check Postgres index health on `idx_notifications_inbox`.\n