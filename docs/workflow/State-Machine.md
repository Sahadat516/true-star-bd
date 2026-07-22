# State Machine Definition

## Execution Flow Graph
```mermaid
stateDiagram-v2
    [*] --> Draft : WorkflowStarted
    Draft --> EligibilityCheck
    
    EligibilityCheck --> ProfileValidation
    EligibilityCheck --> Rejected
    
    ProfileValidation --> DocumentValidation
    ProfileValidation --> Rejected
    
    DocumentValidation --> PendingSubmission
    DocumentValidation --> Rejected
    
    PendingSubmission --> Submitted
    
    Submitted --> PendingAutomaticEvaluation
    
    PendingAutomaticEvaluation --> PendingManualReview
    PendingAutomaticEvaluation --> Approved
    PendingAutomaticEvaluation --> Rejected
    
    PendingManualReview --> Approved
    PendingManualReview --> Rejected
    PendingManualReview --> PendingSubmission : (Requires Info)
    
    Rejected --> Appealed
    Appealed --> PendingManualReview
    
    Approved --> Archived
    Rejected --> Archived
```
