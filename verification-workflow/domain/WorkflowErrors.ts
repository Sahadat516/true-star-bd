import { BaseError } from '../../seller/domain/SellerErrors';

export class InvalidWorkflowTransition extends BaseError { constructor(from: string, to: string) { super('INVALID_TRANSITION', `Cannot transition from ${from} to ${to}`); } }
export class WorkflowAlreadyRunning extends BaseError { constructor() { super('WORKFLOW_RUNNING', 'Workflow is already executing.'); } }
export class WorkflowAlreadyCompleted extends BaseError { constructor() { super('WORKFLOW_COMPLETED', 'Workflow has already reached a terminal state.'); } }
export class CheckpointCorrupted extends BaseError { constructor() { super('CHECKPOINT_CORRUPTED', 'Workflow checkpoint integrity validation failed.'); } }
export class WorkflowConflict extends BaseError { constructor() { super('WORKFLOW_CONFLICT', 'Workflow version conflict during execution.'); } }
