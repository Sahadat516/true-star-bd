# Review Lifecycle Diagram
```mermaid
stateDiagram-v2
    [*] --> PENDING : Create
    PENDING --> ACTIVE : Approved (or Auto-approve)
    ACTIVE --> ARCHIVED : User Deletes
    ACTIVE --> REJECTED : Moderation Rejects
```\n