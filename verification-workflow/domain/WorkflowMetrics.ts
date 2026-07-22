export class WorkflowMetrics {
  constructor(
    public readonly workflowId: string,
    public executionTimeMs: number = 0,
    public stepCount: number = 0,
    public retryCount: number = 0
  ) {}
}
