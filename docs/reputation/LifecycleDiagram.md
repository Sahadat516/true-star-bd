# Reputation Lifecycle Diagram
```mermaid
stateDiagram-v2
    [*] --> ACTIVE : Create
    ACTIVE --> ARCHIVED : Archive Profile
    ARCHIVED --> ACTIVE : Restore Profile
    ACTIVE --> SUSPENDED : Violation
    SUSPENDED --> ACTIVE : Resolved
```\n