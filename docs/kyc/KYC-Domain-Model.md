# KYC Domain Model

## Entity Relationship Diagram
```mermaid
erDiagram
    INDIVIDUAL_KYC {
        UUID id PK
        UUID seller_id UK "1:1 Mapping"
        UUID verification_id
        jsonb data "Encrypted PII payload"
        jsonb metadata
        int version
        timestamp deleted_at
    }

    INDIVIDUAL_KYC_AUDIT {
        UUID id PK
        UUID kyc_id FK
        int version
        jsonb previous_data
        jsonb new_data
        UUID actor
    }

    INDIVIDUAL_KYC ||--o{ INDIVIDUAL_KYC_AUDIT : "tracks history"
```

## Security Pipeline (Data-at-Rest)
```mermaid
graph LR
    A[API Request] --> B[Controller]
    B --> C[Application Service]
    C --> D[Encryption SDK]
    D --> E[KycAggregate]
    E --> F[Repository]
    F --> G[(Postgres JSONB)]
```
