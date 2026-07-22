# Catalog Foundation - Entity Relationship Diagram

```mermaid
erDiagram
    CATALOGS ||--o{ CATEGORIES : owns
    CATEGORIES ||--|| TAXONOMIES : defines
    ATTRIBUTES ||--o{ TAXONOMIES : constrained_by

    CATALOGS {
        string id PK
        string reference
        jsonb configuration
    }
    CATEGORIES {
        string id PK
        string parent_id FK
        string path UK
        jsonb configuration
    }
    ATTRIBUTES {
        string id PK
        string code UK
        string type
        jsonb configuration
    }
    TAXONOMIES {
        string id PK
        string category_id FK UK
        jsonb definition
    }
```\n