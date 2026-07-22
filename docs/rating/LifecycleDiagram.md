# Rating Lifecycle Diagram
```mermaid
stateDiagram-v2
    [*] --> ACTIVE : Create Rating
    ACTIVE --> ARCHIVED : Archive (e.g. buyer deletes)
    ARCHIVED --> ACTIVE : Restore
```\n