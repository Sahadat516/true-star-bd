# Moderation Queue Diagram
```mermaid
stateDiagram-v2
    [*] --> PENDING : Create Case
    PENDING --> IN_REVIEW : Assign Moderator
    IN_REVIEW --> APPROVED : Approve
    IN_REVIEW --> REJECTED : Reject
    IN_REVIEW --> ESCALATED : Escalate
    ESCALATED --> IN_REVIEW : Re-assign
```\n