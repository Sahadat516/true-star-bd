# Product Platform - Entity Relationship Diagram

```mermaid
erDiagram
    PRODUCTS ||--o{ PRODUCT_VARIANTS : contains
    PRODUCTS ||--o{ PRODUCT_MEDIA : attaches
    PRODUCT_VARIANTS ||--o{ PRODUCT_MEDIA : attaches
    PRODUCTS ||--o| PRODUCT_VALIDATIONS : validates
    PRODUCT_VARIANTS ||--o| PRODUCT_VALIDATIONS : validates

    PRODUCTS {
        string id PK
        string seller_id
        string sku UK
        string slug UK
        jsonb profile
    }
    PRODUCT_VARIANTS {
        string id PK
        string product_id FK
        string sku UK
        string combination_hash UK
        jsonb selections
    }
    PRODUCT_MEDIA {
        string id PK
        string product_id FK
        string variant_id FK
        jsonb collections
    }
    PRODUCT_VALIDATIONS {
        string id PK
        string target_id FK UK
        jsonb rule_set
        boolean is_publish_ready
    }
```\n