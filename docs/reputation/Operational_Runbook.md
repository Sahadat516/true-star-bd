# Operational Runbook: Seller Reputation Platform

## 1. System Health Checks
- **Ratings Engine API**: Verify latencies are < 40ms.
- **Moderation Queue**: Ensure `PENDING` case counts do not exceed 500 without triggering alerts.
- **Analytics Cron**: Verify `updateMetricsSnapshot` executes daily at 00:00 UTC.

## 2. Common Issues
**Issue:** Trust Score not updating.
**Resolution:** Check Event Bus dead-letter queue for failed `RatingUpdated` or `ReviewCreated` events.

**Issue:** Analytics Snapshots failing duplicate checks.
**Resolution:** Verify the idempotency key in the Analytics Cron job.\n