# Category Repository Pattern
```mermaid
flowchart LR
    App[CategoryApplication] --> Repo[CategoryRepository Interface]
    Repo --> Impl[Database Implementation]
    Impl --> DB[(PostgreSQL Path Index)]
```\n