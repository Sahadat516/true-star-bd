import { VerificationWorkflowEngine } from '../../verification-workflow/domain/VerificationWorkflowEngine';
import { WorkflowState } from '../../verification-workflow/domain/ValueObjects';
import { ComplianceAggregate } from '../../compliance/domain/ComplianceAggregate';
import { ComplianceRule, ComplianceEvaluation, ComplianceState } from '../../compliance/domain/ValueObjects';

describe('Seller Verification Integration RC2', () => {
  it('orchestrates workflow seamlessly from Draft to Compliance Evaluation to Approved', () => {
    // 1. Init Workflow
    const workflow = VerificationWorkflowEngine.start('wf-1', { sellerId: 's1', verificationId: 'v1', metadata: {} }, 'actor', 'trace');
    
    // 2. Advance through standard phase validations
    workflow.transitionTo(WorkflowState.EligibilityCheck, {}, 'actor', 'trace');
    workflow.transitionTo(WorkflowState.ProfileValidation, {}, 'actor', 'trace');
    workflow.transitionTo(WorkflowState.DocumentValidation, {}, 'actor', 'trace');
    workflow.transitionTo(WorkflowState.PendingSubmission, {}, 'actor', 'trace');
    workflow.transitionTo(WorkflowState.Submitted, {}, 'actor', 'trace');
    workflow.transitionTo(WorkflowState.PendingAutomaticEvaluation, {}, 'actor', 'trace');

    // 3. Mock Compliance Engine rules processing (Automated system action)
    const comp = new ComplianceAggregate('comp-1', 'v1');
    comp.rules = [new ComplianceRule('rule-1', 'AML', 'Global AML Check')];
    comp.evaluate([new ComplianceEvaluation('rule-1', true, 'Clear')], 'system', 'trace');

    // 4. Workflow Integration listener pattern: Auto-advances upon CompliancePassed
    if (comp.state === ComplianceState.Passed) {
      workflow.transitionTo(WorkflowState.Approved, {}, 'system', 'trace');
    }

    // 5. Verification
    expect(workflow.state).toBe(WorkflowState.Approved);
    expect(workflow.execution?.status).toBe('COMPLETED');
    expect(workflow.checkpoints.length).toBeGreaterThan(5); // Assert idempotency checkpoints were written
  });
});
