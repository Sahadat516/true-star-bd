# Operations Lifecycle Diagram
```mermaid
stateDiagram-v2
    [*] --> ACTIVE : Create Profile
    ACTIVE --> ACTIVE : Update Workspace
    ACTIVE --> ARCHIVED : Archive Profile
    ARCHIVED --> ACTIVE : Restore Profile
```\n