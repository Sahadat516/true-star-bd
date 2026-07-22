import { WorkflowRepository } from '../repository/WorkflowRepository';
import { VerificationWorkflowEngine } from '../domain/VerificationWorkflowEngine';
import { WorkflowContext, WorkflowState } from '../domain/ValueObjects';
import { WorkflowCoordinator } from '../domain/WorkflowCoordinator';

const generateId = () => Math.random().toString(36).substring(7);

export class StartWorkflow {
  constructor(private repo: WorkflowRepository) {}
  async execute(context: WorkflowContext, actor: string, traceId: string): Promise<string> {
    const engine = VerificationWorkflowEngine.start(generateId(), context, actor, traceId);
    await this.repo.save(engine);
    return engine.id;
  }
}

export class ContinueWorkflow {
  constructor(private repo: WorkflowRepository, private coordinator: WorkflowCoordinator) {}
  
  async execute(workflowId: string, nextState: WorkflowState, contextUpdates: Partial<WorkflowContext>, actor: string, traceId: string): Promise<void> {
    const engine = await this.repo.findById(workflowId);
    if (!engine) throw new Error('Workflow not found');
    
    // Explicit requested transition
    engine.transitionTo(nextState, contextUpdates, actor, traceId);
    
    // Evaluate if immediate auto-advancement can occur
    this.coordinator.executeStep(engine, actor, traceId);
    
    await this.repo.save(engine);
  }
}
