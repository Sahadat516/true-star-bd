# Snapshot Lifecycle
```mermaid
stateDiagram-v2
    [*] --> MetricGenerated : System Job
    MetricGenerated --> SnapshotValidated : Integrity Check
    SnapshotValidated --> AppendedToAggregate : Unique Day
    AppendedToAggregate --> Saved : Persisted to Read-Model
```\n