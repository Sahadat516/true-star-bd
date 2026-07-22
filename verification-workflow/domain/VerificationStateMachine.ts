import { WorkflowState } from './ValueObjects';
import { WorkflowTransitionPolicy } from './WorkflowTransitionPolicy';
import { InvalidWorkflowTransition, WorkflowAlreadyCompleted } from './WorkflowErrors';

export class VerificationStateMachine {
  private terminalStates = new Set([WorkflowState.Approved, WorkflowState.Archived]);
  
  constructor(private policy: WorkflowTransitionPolicy) {}

  public validateTransition(currentState: WorkflowState, nextState: WorkflowState): void {
    if (this.terminalStates.has(currentState) && nextState !== WorkflowState.Archived) {
      throw new WorkflowAlreadyCompleted();
    }
    
    if (!this.policy.canTransition(currentState, nextState)) {
      throw new InvalidWorkflowTransition(currentState, nextState);
    }
  }
}
