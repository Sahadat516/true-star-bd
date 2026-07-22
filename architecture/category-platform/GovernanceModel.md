# Governance & Publication Model
```mermaid
stateDiagram-v2
    state "Approval Flow" as AF {
        [*] --> PENDING
        PENDING --> APPROVED
        PENDING --> REJECTED
    }
    
    state "Publication Flow" as PF {
        [*] --> DRAFT
        DRAFT --> PUBLISHED : If APPROVED
        PUBLISHED --> ARCHIVED
        DRAFT --> ARCHIVED
    }
```\n