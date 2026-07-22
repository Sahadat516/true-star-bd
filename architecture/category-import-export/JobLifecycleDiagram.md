# Job Lifecycle Diagram
```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> QUEUED : Queue
    QUEUED --> VALIDATING : Validate
    VALIDATING --> VALIDATED : Pass
    VALIDATING --> FAILED : Fail Validation
    VALIDATED --> RUNNING : Start
    RUNNING --> COMPLETED : Complete
    RUNNING --> FAILED : Fail
    DRAFT --> CANCELLED
    QUEUED --> CANCELLED
    VALIDATING --> CANCELLED
    VALIDATED --> CANCELLED
    RUNNING --> CANCELLED
```\n