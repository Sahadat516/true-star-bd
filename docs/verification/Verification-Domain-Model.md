# Verification Domain Model

## Entity Relationship Diagram
```mermaid
erDiagram
    SELLER_VERIFICATIONS {
        UUID id PK
        UUID seller_id UK "1:1 Mapping"
        string type "Individual | Corporate"
        string level "Basic | Identity | Business"
        string status
        jsonb metadata
        jsonb decision
        int version
        timestamp deleted_at
    }

    SELLER_VERIFICATION_AUDIT {
        UUID id PK
        UUID verification_id FK
        int version
        string previous_status
        string new_status
        UUID actor
        string reason
    }

    SELLER_VERIFICATIONS ||--o{ SELLER_VERIFICATION_AUDIT : "tracks history"
```

## State Workflow
```mermaid
stateDiagram-v2
    [*] --> Draft : Aggregate Created
    Draft --> Submitted : Seller Submits
    
    Submitted --> Approved : Decision (Approve)
    Submitted --> Rejected : Decision (Reject)
    Submitted --> PendingSubmission : Decision (RequireMoreInfo)
    
    PendingSubmission --> Submitted : Resubmitted
    
    Approved --> Expired : Document Expiry
    Rejected --> Draft : Reset by Admin
    
    Draft --> Archived : Soft Delete
```
