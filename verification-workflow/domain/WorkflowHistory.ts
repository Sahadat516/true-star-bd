import { WorkflowState, WorkflowVersion } from './ValueObjects';

export class WorkflowHistory {
  constructor(
    public readonly id: string,
    public readonly workflowId: string,
    public readonly version: WorkflowVersion,
    public readonly previousState: WorkflowState | null,
    public readonly newState: WorkflowState,
    public readonly actor: string,
    public readonly traceId: string,
    public readonly timestamp: Date = new Date()
  ) {}
}
