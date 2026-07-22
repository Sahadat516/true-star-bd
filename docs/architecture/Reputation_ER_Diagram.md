# Reputation Platform - Entity Relationship Diagram

```mermaid
erDiagram
    SELLER_REPUTATION ||--o{ RATINGS : receives
    SELLER_REPUTATION ||--o{ REVIEWS : receives
    SELLER_REPUTATION ||--|{ ANALYTICS_PROFILES : aggregates
    REVIEWS ||--o{ MODERATION_CASES : flagged
    ANALYTICS_PROFILES ||--o{ ANALYTICS_SNAPSHOTS : generates
    ANALYTICS_PROFILES ||--o{ ANALYTICS_TRENDS : tracks

    SELLER_REPUTATION {
        string id PK
        string seller_id
        decimal trust_score
    }
    RATINGS {
        string id PK
        string transaction_ref
        int communication
        int delivery
        decimal weighted_score
    }
    REVIEWS {
        string id PK
        string order_ref
        string title
        text body
    }
    MODERATION_CASES {
        string id PK
        string target_ref
        string state
    }
    ANALYTICS_SNAPSHOTS {
        string id PK
        string analytics_id FK
        decimal average_rating
        jsonb rating_distribution
    }
```\n