import { VerificationWorkflowEngine } from '../../verification-workflow/domain/VerificationWorkflowEngine';
import { WorkflowState, WorkflowContext } from '../../verification-workflow/domain/ValueObjects';
import { InvalidWorkflowTransition, WorkflowAlreadyCompleted } from '../../verification-workflow/domain/WorkflowErrors';

describe('Verification Workflow Engine Core', () => {
  const context: WorkflowContext = { sellerId: 's1', verificationId: 'v1', metadata: {} };

  it('starts in Draft state and creates an initial checkpoint snapshot', () => {
    const engine = VerificationWorkflowEngine.start('wf1', context, 'actor', 'trace');
    expect(engine.state).toBe(WorkflowState.Draft);
    expect(engine.checkpoints.length).toBe(1);
    expect(engine.history.length).toBe(1);
    expect(engine.version).toBe(1);
  });

  it('transitions deterministically and enforces strict state machine rules', () => {
    const engine = VerificationWorkflowEngine.start('wf1', context, 'actor', 'trace');
    engine.transitionTo(WorkflowState.EligibilityCheck, {}, 'actor', 'trace');
    
    expect(engine.state).toBe(WorkflowState.EligibilityCheck);
    expect(engine.checkpoints.length).toBe(2);
    expect(engine.version).toBe(2);
  });

  it('rejects invalid matrix transitions', () => {
    const engine = VerificationWorkflowEngine.start('wf1', context, 'actor', 'trace');
    // Cannot jump from Draft directly to Approved, skipping validation
    expect(() => engine.transitionTo(WorkflowState.Approved, {}, 'actor', 'trace')).toThrow(InvalidWorkflowTransition);
  });

  it('updates execution metrics automatically', () => {
    const engine = VerificationWorkflowEngine.start('wf1', context, 'actor', 'trace');
    engine.transitionTo(WorkflowState.EligibilityCheck, {}, 'actor', 'trace');
    expect(engine.metrics.stepCount).toBe(1);
  });

  it('prevents transitioning from a terminal state', () => {
    const engine = VerificationWorkflowEngine.start('wf1', context, 'actor', 'trace');
    engine.transitionTo(WorkflowState.EligibilityCheck, {}, 'actor', 'trace');
    engine.transitionTo(WorkflowState.Rejected, {}, 'actor', 'trace'); // Rejected isn't technically terminal if Appealed, but Approved is. Let's force it to Approved to test.
    
    engine.state = WorkflowState.Approved; // manually force for test
    expect(() => engine.transitionTo(WorkflowState.EligibilityCheck, {}, 'actor', 'trace')).toThrow(WorkflowAlreadyCompleted);
  });
});
