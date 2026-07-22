# Review Queue & Routing Architecture

```mermaid
graph TD
    Engine[Verification Workflow Engine] -->|State: PendingManualReview| Queue[Review Queue System]
    Queue -->|Enqueue| Pool[Tier 1 Queue]
    Pool -->|Agent Polls| Agent(Reviewer Agent)
    Agent -->|Checkout| Case[ReviewAggregate]
    Case -->|Submit Decision| Engine
```

# Compliance Engine Flow

```mermaid
sequenceDiagram
    participant Engine as WorkflowEngine
    participant Comp as ComplianceAggregate
    participant Rules as Policy Evaluator
    
    Engine->>Comp: evaluate(evaluations)
    Comp->>Rules: validate against active Rules
    alt Critical Rule Fails
        Rules-->>Comp: throw ComplianceRuleViolation
        Comp->>Engine: emit ComplianceFailed
    else All Pass
        Rules-->>Comp: true
        Comp->>Engine: emit CompliancePassed
    end
```
