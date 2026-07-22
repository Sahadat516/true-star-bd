# Verification System Guide

## ER Diagram (Macro Integration)
```mermaid
erDiagram
    SELLER ||--o| VERIFICATION : "initiates"
    VERIFICATION ||--o| VERIFICATION_WORKFLOW : "tracked by"
    VERIFICATION_WORKFLOW ||--o| INDIVIDUAL_KYC : "context contains"
    VERIFICATION_WORKFLOW ||--o| BUSINESS_VERIF : "context contains"
    VERIFICATION_WORKFLOW ||--o{ VERIFICATION_DOCUMENTS : "context contains"
    
    VERIFICATION_WORKFLOW ||--o| COMPLIANCE : "triggers eval"
    VERIFICATION_WORKFLOW ||--o| MANUAL_REVIEW : "drops into queue"
```

## Saga Execution Pattern
When a Seller registers, the `SellerFoundation` module emits an event. The `WorkflowEngine` catches this and spawns a Workflow. 
The Engine holds the state, but delegates physical byte storage to `Documents`, PII to `KYC/KYB`, human SLAs to `ManualReview`, and automated triggers to `Compliance`. 
