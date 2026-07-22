# Document Domain Model

## Entity Relationship Diagram
```mermaid
erDiagram
    VERIFICATION_DOCUMENTS {
        UUID id PK
        UUID uploader_id
        string category
        string type
        string storage_provider
        string storage_bucket
        string storage_key
        string checksum_hash UK "Prevents duplicate uploads"
        jsonb metadata
        int version
    }

    VERIFICATION_DOCUMENTS_AUDIT {
        UUID id PK
        UUID document_id FK
        jsonb previous_metadata
        jsonb new_metadata
        UUID actor
    }

    VERIFICATION_DOCUMENTS ||--o{ VERIFICATION_DOCUMENTS_AUDIT : "tracks changes"
```

## Storage Architecture Pipeline
```mermaid
graph TD
    Client -->|1. Request Upload URL| API
    API -->|2. Generate Presigned URL| StorageAdapter[Storage Provider Interface]
    StorageAdapter -->|3. URL| API
    API -->|4. Return URL| Client
    Client -->|5. PUT Bytes| S3[(Amazon S3 / Azure)]
    Client -->|6. Register Metadata| API
    API -->|7. Enforce Policy & Commit| DocumentDomain[VerificationDocumentAggregate]
```
