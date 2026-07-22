import { CheckpointId, WorkflowSnapshot } from './ValueObjects';

export class WorkflowCheckpoint {
  constructor(
    public readonly id: CheckpointId,
    public readonly snapshot: WorkflowSnapshot,
    public readonly createdAt: Date = new Date()
  ) {}
}
