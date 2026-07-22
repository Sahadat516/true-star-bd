# Catalog Lifecycle
```mermaid
stateDiagram-v2
    [*] --> DRAFT : Create Catalog
    DRAFT --> ACTIVE : Activate
    ACTIVE --> ARCHIVED : Archive
    DRAFT --> ARCHIVED : Archive
    ARCHIVED --> DRAFT : Restore
```\n