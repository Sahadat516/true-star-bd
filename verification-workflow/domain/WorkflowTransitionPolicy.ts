import { WorkflowState } from './ValueObjects';

export class WorkflowTransitionPolicy {
  // Deterministic valid transition matrix
  private allowedTransitions: Map<WorkflowState, Set<WorkflowState>> = new Map([
    [WorkflowState.Draft, new Set([WorkflowState.EligibilityCheck, WorkflowState.Archived])],
    [WorkflowState.EligibilityCheck, new Set([WorkflowState.ProfileValidation, WorkflowState.Rejected])],
    [WorkflowState.ProfileValidation, new Set([WorkflowState.DocumentValidation, WorkflowState.Rejected])],
    [WorkflowState.DocumentValidation, new Set([WorkflowState.PendingSubmission, WorkflowState.Rejected])],
    [WorkflowState.PendingSubmission, new Set([WorkflowState.Submitted])],
    [WorkflowState.Submitted, new Set([WorkflowState.PendingAutomaticEvaluation])],
    [WorkflowState.PendingAutomaticEvaluation, new Set([WorkflowState.PendingManualReview, WorkflowState.Approved, WorkflowState.Rejected])],
    [WorkflowState.PendingManualReview, new Set([WorkflowState.Approved, WorkflowState.Rejected, WorkflowState.PendingSubmission])],
    [WorkflowState.Rejected, new Set([WorkflowState.Appealed, WorkflowState.Archived])],
    [WorkflowState.Appealed, new Set([WorkflowState.PendingManualReview])],
    [WorkflowState.Approved, new Set([WorkflowState.Archived])]
  ]);

  public canTransition(from: WorkflowState, to: WorkflowState): boolean {
    const allowed = this.allowedTransitions.get(from);
    return allowed ? allowed.has(to) : false;
  }
}
