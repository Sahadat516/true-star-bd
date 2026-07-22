import { WorkflowId, WorkflowState, WorkflowVersion, WorkflowContext, WorkflowSnapshot } from './ValueObjects';
import { WorkflowHistory } from './WorkflowHistory';
import { WorkflowCheckpoint } from './WorkflowCheckpoint';
import { WorkflowExecution } from './WorkflowExecution';
import { WorkflowMetrics } from './WorkflowMetrics';
import { VerificationStateMachine } from './VerificationStateMachine';
import { WorkflowTransitionPolicy } from './WorkflowTransitionPolicy';
import { WorkflowStarted, WorkflowCheckpointReached, WorkflowCompleted, WorkflowArchived, WorkflowRestored } from './WorkflowEvents';
import { DomainEvent } from '../../seller/domain/SellerEvents';

export class VerificationWorkflowEngine {
  private _domainEvents: DomainEvent[] = [];
  public history: WorkflowHistory[] = [];
  public checkpoints: WorkflowCheckpoint[] = [];
  public execution: WorkflowExecution | null = null;
  public metrics: WorkflowMetrics;
  public deletedAt: Date | null = null;

  private static stateMachine = new VerificationStateMachine(new WorkflowTransitionPolicy());

  constructor(
    public readonly id: WorkflowId,
    public state: WorkflowState,
    public context: WorkflowContext,
    public version: WorkflowVersion = 1
  ) {
    this.metrics = new WorkflowMetrics(id);
  }

  public get domainEvents(): ReadonlyArray<DomainEvent> { return this._domainEvents; }
  public clearEvents(): void { this._domainEvents = []; }
  private addEvent(event: DomainEvent): void { this._domainEvents.push(event); }

  public static start(id: WorkflowId, context: WorkflowContext, actor: string, traceId: string): VerificationWorkflowEngine {
    const engine = new VerificationWorkflowEngine(id, WorkflowState.Draft, context);
    engine.execution = new WorkflowExecution(traceId);
    engine.recordHistory(null, WorkflowState.Draft, actor, traceId);
    engine.createCheckpoint();
    engine.addEvent(new WorkflowStarted(id));
    return engine;
  }

  public transitionTo(nextState: WorkflowState, contextUpdates: Partial<WorkflowContext>, actor: string, traceId: string): void {
    VerificationWorkflowEngine.stateMachine.validateTransition(this.state, nextState);
    
    const oldState = this.state;
    this.state = nextState;
    this.context = { ...this.context, ...contextUpdates };
    this.version += 1;
    this.metrics.stepCount += 1;

    this.recordHistory(oldState, nextState, actor, traceId);
    this.createCheckpoint();
    
    this.addEvent(new WorkflowCheckpointReached(this.id, this.checkpoints[this.checkpoints.length - 1].id, nextState));

    if (nextState === WorkflowState.Approved || nextState === WorkflowState.Rejected) {
      if (this.execution) {
        this.execution.status = 'COMPLETED';
        this.execution.completedAt = new Date();
      }
      this.addEvent(new WorkflowCompleted(this.id, nextState));
    }
  }

  public archive(actor: string, traceId: string): void {
    const oldState = this.state;
    this.state = WorkflowState.Archived;
    this.deletedAt = new Date();
    this.version += 1;
    this.recordHistory(oldState, this.state, actor, traceId);
    this.addEvent(new WorkflowArchived(this.id));
  }

  public restore(actor: string, traceId: string): void {
    const oldState = this.state;
    this.state = this.history[this.history.length - 2].newState; // Revert to pre-archived state
    this.deletedAt = null;
    this.version += 1;
    this.recordHistory(oldState, this.state, actor, traceId);
    this.addEvent(new WorkflowRestored(this.id));
  }

  private createCheckpoint(): void {
    const snapshot: WorkflowSnapshot = {
      state: this.state,
      context: JSON.parse(JSON.stringify(this.context)),
      version: this.version,
      updatedAt: new Date()
    };
    this.checkpoints.push(new WorkflowCheckpoint(Math.random().toString(36).substring(7), snapshot));
  }

  private recordHistory(oldState: WorkflowState | null, newState: WorkflowState, actor: string, traceId: string): void {
    this.history.push(new WorkflowHistory(
      Math.random().toString(36).substring(7),
      this.id,
      this.version,
      oldState,
      newState,
      actor,
      traceId,
      new Date()
    ));
  }
}
