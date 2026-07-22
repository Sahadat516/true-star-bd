import { DomainEvent } from '../../seller/domain/SellerEvents';

export class BusinessProfileCreated implements DomainEvent { public readonly eventName = 'BusinessProfileCreated'; public readonly occurredOn = new Date(); constructor(public readonly businessId: string, public readonly sellerId: string) {} }
export class BusinessProfileUpdated implements DomainEvent { public readonly eventName = 'BusinessProfileUpdated'; public readonly occurredOn = new Date(); constructor(public readonly businessId: string, public readonly version: number) {} }
export class BusinessProfileArchived implements DomainEvent { public readonly eventName = 'BusinessProfileArchived'; public readonly occurredOn = new Date(); constructor(public readonly businessId: string) {} }
export class BusinessProfileRestored implements DomainEvent { public readonly eventName = 'BusinessProfileRestored'; public readonly occurredOn = new Date(); constructor(public readonly businessId: string) {} }
