import { VerificationWorkflowEngine } from './VerificationWorkflowEngine';
import { WorkflowState } from './ValueObjects';
import { WorkflowPolicyResolver } from './WorkflowPolicyResolver';

export class WorkflowCoordinator {
  constructor(private resolver: WorkflowPolicyResolver) {}

  public executeStep(engine: VerificationWorkflowEngine, actor: string, traceId: string): void {
    // Automated coordination boundary.
    // E.g. Engine lands in EligibilityCheck, Coordinator evaluates policy and commands transition.
    if (engine.state === WorkflowState.EligibilityCheck) {
       const isEligible = this.resolver.resolveEligibilityPolicy(engine.context);
       if (isEligible) {
         engine.transitionTo(WorkflowState.ProfileValidation, {}, actor, traceId);
       } else {
         engine.transitionTo(WorkflowState.Rejected, { reason: 'Eligibility failed' }, actor, traceId);
       }
    }
  }
}
