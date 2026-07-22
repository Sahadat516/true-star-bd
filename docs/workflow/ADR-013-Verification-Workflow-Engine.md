# ADR 013: Verification Workflow Engine and Decoupling

## Status
Accepted

## Context
The verification process is a complex pipeline (KYC, KYB, Document processing, Manual compliance review, Risk engine hooks). Hardcoding this flow inside the individual domain aggregates creates massive tight coupling and makes retry/checkpoint mechanisms extremely difficult.

## Decision
1. **Decoupled Orchestrator**: The `VerificationWorkflowEngine` acts as a pure State Machine. It holds the `WorkflowContext` (references to Seller, KYC, Docs) but executes NO business logic itself.
2. **Policy Delegation**: Business logic evaluations (e.g. "Is this document valid?") are handled by the aggregates. The `WorkflowCoordinator` and `WorkflowPolicyResolver` bridge the engine to the domain logic.
3. **Checkpoints & Idempotency**: After every valid transition, a `WorkflowSnapshot` (checkpoint) is stored. If a server crashes mid-flight during the `Automatic Policy Evaluation` step, the workflow can resume deterministically from the last committed Checkpoint.

## Consequences
- Modifying the verification flow simply requires updating the `WorkflowTransitionPolicy` matrix, reducing testing overhead compared to refactoring complex aggregate roots.
