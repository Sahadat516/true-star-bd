# Product Lifecycle Diagram
```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> PUBLISHED
    PUBLISHED --> ARCHIVED
    DRAFT --> ARCHIVED
    ARCHIVED --> DRAFT : Restore
```\n