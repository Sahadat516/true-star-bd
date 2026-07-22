import { DomainEvent } from '../../seller/domain/SellerEvents';

export class WorkflowStarted implements DomainEvent { public readonly eventName = 'WorkflowStarted'; public readonly occurredOn = new Date(); constructor(public readonly workflowId: string) {} }
export class WorkflowCheckpointReached implements DomainEvent { public readonly eventName = 'WorkflowCheckpointReached'; public readonly occurredOn = new Date(); constructor(public readonly workflowId: string, public readonly checkpointId: string, public readonly state: string) {} }
export class WorkflowCompleted implements DomainEvent { public readonly eventName = 'WorkflowCompleted'; public readonly occurredOn = new Date(); constructor(public readonly workflowId: string, public readonly outcome: string) {} }
export class WorkflowRejected implements DomainEvent { public readonly eventName = 'WorkflowRejected'; public readonly occurredOn = new Date(); constructor(public readonly workflowId: string, public readonly reason: string) {} }
export class WorkflowArchived implements DomainEvent { public readonly eventName = 'WorkflowArchived'; public readonly occurredOn = new Date(); constructor(public readonly workflowId: string) {} }
export class WorkflowRestored implements DomainEvent { public readonly eventName = 'WorkflowRestored'; public readonly occurredOn = new Date(); constructor(public readonly workflowId: string) {} }
