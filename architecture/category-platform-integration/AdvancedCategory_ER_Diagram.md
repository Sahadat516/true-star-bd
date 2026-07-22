# Advanced Category Platform - Entity Relationship Diagram

```mermaid
erDiagram
    CATEGORIES ||--o| CATEGORY_PLATFORMS : configures
    CATEGORIES ||--o| CATEGORY_LOCALIZATIONS : translates
    CATEGORIES ||--o| CATEGORY_SEO_PROFILES : optimizes
    IMPORT_EXPORT_JOBS }o--|| CATEGORY_PLATFORMS : targets

    CATEGORIES {
        string id PK
        string path UK
    }
    CATEGORY_PLATFORMS {
        string id PK
        string category_id FK UK
        jsonb governance
        string publication_state
    }
    CATEGORY_LOCALIZATIONS {
        string id PK
        string category_id FK UK
        jsonb localizations
        jsonb fallback_policy
    }
    CATEGORY_SEO_PROFILES {
        string id PK
        string category_id FK UK
        string canonical_url UK
        jsonb profile_data
    }
    IMPORT_EXPORT_JOBS {
        string id PK
        string type
        jsonb details
    }
```\n