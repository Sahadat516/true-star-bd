import { DomainEvent } from '../../seller/domain/SellerEvents';

export class ReviewCaseCreated implements DomainEvent { public readonly eventName = 'ReviewCaseCreated'; public readonly occurredOn = new Date(); constructor(public readonly caseId: string, public readonly referenceId: string) {} }
export class ReviewerAssigned implements DomainEvent { public readonly eventName = 'ReviewerAssigned'; public readonly occurredOn = new Date(); constructor(public readonly caseId: string, public readonly reviewerId: string) {} }
export class ReviewCompleted implements DomainEvent { public readonly eventName = 'ReviewCompleted'; public readonly occurredOn = new Date(); constructor(public readonly caseId: string, public readonly outcome: string) {} }
export class ReviewArchived implements DomainEvent { public readonly eventName = 'ReviewArchived'; public readonly occurredOn = new Date(); constructor(public readonly caseId: string) {} }
