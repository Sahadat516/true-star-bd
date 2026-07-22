# ADR 014: Review & Compliance Segregation

## Status
Accepted

## Context
Manual Review cases and Automated Compliance checks represent two distinct pipelines in the verification domain. Mixing them violates SRP. Compliance checks are usually fast, deterministic, rule-engine driven. Manual reviews involve human latency, queues, escalations, and evidence gathering.

## Decision
1. **Isolated Domains**: Created `manual-review` (handling Assignments, Queues, Human Decisions) and `compliance` (handling Rules, Evaluations, Automated Scores).
2. **Review Queue Abstraction**: Reassignments, escalations, and queue assignments are bound strictly inside `manual-review`. 
3. **Workflow Integration**: The previously built `VerificationWorkflowEngine` will orchestrate calling the Compliance module. If the compliance module returns `Passed`, it auto-advances. If it requires manual intervention, the Workflow Engine will drop a case into the `ReviewQueue`.

## Consequences
- Requires the `WorkflowCoordinator` to act as an event-listener or command-dispatcher that bridges the `workflow` context to the `review` queues.
