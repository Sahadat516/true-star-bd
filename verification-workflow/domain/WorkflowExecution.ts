export class WorkflowExecution {
  constructor(
    public readonly executionId: string,
    public readonly startedAt: Date = new Date(),
    public completedAt: Date | null = null,
    public status: 'RUNNING' | 'COMPLETED' | 'FAILED' = 'RUNNING'
  ) {}
}
