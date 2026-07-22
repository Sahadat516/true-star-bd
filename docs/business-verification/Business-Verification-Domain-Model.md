# Business Verification Domain Model

## Entity Relationship Diagram
```mermaid
erDiagram
    BUSINESS_VERIFICATION {
        UUID id PK
        UUID seller_id UK "1:1 Mapping"
        jsonb profile "Encrypted Legal Entity & Tax Data"
        int version
        timestamp deleted_at
    }

    BUSINESS_VERIFICATION_AUDIT {
        UUID id PK
        UUID business_id FK
        int version
        jsonb previous_profile
        jsonb new_profile
        UUID actor
        string trace_id
    }

    BUSINESS_VERIFICATION ||--o{ BUSINESS_VERIFICATION_AUDIT : "tracks history"
```

## Internal Profile Composition
```mermaid
classDiagram
    class BusinessProfile {
        +LegalEntity entity
        +AuthorizedRepresentative representative
        +BusinessMetadata metadata
    }

    class LegalEntity {
        +EncryptedData legalName
        +BusinessType type
        +BusinessRegistration registration
        +TaxRegistration taxRegistration
    }

    class AuthorizedRepresentative {
        +RepresentativeReference id
        +String relationship
        +Boolean isVerified
    }

    BusinessProfile *-- LegalEntity
    BusinessProfile *-- AuthorizedRepresentative
```
