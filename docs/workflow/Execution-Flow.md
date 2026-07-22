# Workflow Execution Pipeline

```mermaid
sequenceDiagram
    participant App as WorkflowApplication
    participant Coord as WorkflowCoordinator
    participant Engine as WorkflowEngine (State Machine)
    participant Policy as Domain Policies (KYC/KYB/Docs)
    participant DB as Postgres

    App->>Engine: start(context)
    Engine->>Engine: snapshot Checkpoint 1
    Engine-->>App: WorkflowStarted (Draft)

    App->>Coord: executeStep(Draft -> Eligibility)
    Coord->>Policy: resolveEligibilityPolicy(context)
    Policy-->>Coord: true (Eligible)
    Coord->>Engine: transitionTo(ProfileValidation)
    Engine->>Engine: validate transition via Policy Matrix
    Engine->>Engine: snapshot Checkpoint 2
    Engine->>DB: persist checkpoints and history
```
