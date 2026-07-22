# Snapshot Lifecycle
1. Application layer calculates or ingests new metrics.
2. `MetricsSnapshot` object is created.
3. Passed to `AnalyticsAggregate.updateMetricsSnapshot()`.
4. Integrity is verified via `AnalyticsValidationService`.
5. Aggregate calculates the `TrendAnalysis` by comparing to previous snapshots.
6. Snapshot and Trend are appended to the Aggregate.
7. Snapshot is saved to read-optimized storage for querying.\n