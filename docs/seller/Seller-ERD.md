```mermaid
erDiagram
    SELLER {
        UUID id PK
        UUID user_id UK "One seller per user"
        string slug UK "Globally unique"
        string display_name
        string status
        string type
        jsonb metadata
        int version "Optimistic locking"
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at "Soft delete support"
    }

    SELLER_AUDIT {
        UUID id PK
        UUID seller_id FK
        string action
        jsonb changes
        UUID performed_by
        timestamp created_at
    }

    SELLER ||--o{ SELLER_AUDIT : "has many"
```
