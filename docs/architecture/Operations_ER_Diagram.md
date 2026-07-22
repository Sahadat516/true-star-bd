# Operations Platform - Entity Relationship Diagram

```mermaid
erDiagram
    SELLER_OPERATIONS ||--|| SELLER_DASHBOARDS : configs
    SELLER_OPERATIONS ||--o{ SELLER_NOTIFICATIONS : alerts
    SELLER_OPERATIONS ||--o{ SELLER_ACTIVITIES : logs
    SELLER_OPERATIONS ||--|| SELLER_INSIGHTS : tracks

    SELLER_OPERATIONS {
        string id PK
        string seller_reference
        jsonb workspace_config
    }
    SELLER_DASHBOARDS {
        string id PK
        string seller_reference
        jsonb layout
    }
    SELLER_NOTIFICATIONS {
        string id PK
        string inbox_id
        string category
    }
    SELLER_ACTIVITIES {
        string id PK
        string seller_reference
        string action
    }
    SELLER_INSIGHTS {
        string id PK
        string seller_reference
        jsonb current_metric
    }
```\n