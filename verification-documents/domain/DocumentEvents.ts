import { DomainEvent } from '../../seller/domain/SellerEvents';

export class DocumentRegistered implements DomainEvent { public readonly eventName = 'DocumentRegistered'; public readonly occurredOn = new Date(); constructor(public readonly documentId: string) {} }
export class DocumentUpdated implements DomainEvent { public readonly eventName = 'DocumentUpdated'; public readonly occurredOn = new Date(); constructor(public readonly documentId: string, public readonly version: number) {} }
export class DocumentArchived implements DomainEvent { public readonly eventName = 'DocumentArchived'; public readonly occurredOn = new Date(); constructor(public readonly documentId: string) {} }
export class DocumentRestored implements DomainEvent { public readonly eventName = 'DocumentRestored'; public readonly occurredOn = new Date(); constructor(public readonly documentId: string) {} }
export class DocumentVersionChanged implements DomainEvent { public readonly eventName = 'DocumentVersionChanged'; public readonly occurredOn = new Date(); constructor(public readonly documentId: string, public readonly newVersion: number) {} }
