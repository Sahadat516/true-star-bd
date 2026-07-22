# Seller State Machine & Lifecycle Flow

## Transition Matrix

```mermaid
stateDiagram-v2
    [*] --> Draft : Seller Created
    
    Draft --> PendingVerification : Submit Docs
    Draft --> Closed : Manual Close
    Draft --> Deleted : Soft Delete
    
    PendingVerification --> PendingApproval : Docs Validated
    PendingVerification --> Closed : Failed Check
    
    PendingApproval --> Active : Approved
    PendingApproval --> Closed : Rejected
    
    Active --> Restricted : Policy Violation
    Active --> Suspended : Severe Violation
    Active --> UnderInvestigation : Flagged by Risk
    Active --> Closed : Merchant Request
    
    Restricted --> Active : Resolved
    Restricted --> Suspended : Escalated
    Restricted --> Closed : Terminated
    
    Suspended --> Active : Resolved
    Suspended --> Restricted : Partially Resolved
    Suspended --> UnderInvestigation : Deep Dive
    Suspended --> Closed : Terminated
    
    UnderInvestigation --> Active : Cleared
    UnderInvestigation --> Suspended : Violation Confirmed
    UnderInvestigation --> Closed : Terminated
    
    Closed --> Archived : Data Retention Policy
    Closed --> Active : Re-opened
    
    Archived --> Closed : Restored
```

## Immutable Audit Trailing
Whenever a state transition occurs (e.g., `Active --> Suspended`), the engine enforces that:
1. An Actor ID (UUID of admin/system) is provided.
2. A valid Reason string is provided.
3. The aggregate's `version` increments by 1.
4. A standard Event (`SellerSuspended`) is fired for the outbox.
