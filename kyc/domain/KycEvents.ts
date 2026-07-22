import { DomainEvent } from '../../seller/domain/SellerEvents';

export class KycProfileCreated implements DomainEvent { public readonly eventName = 'KycProfileCreated'; public readonly occurredOn = new Date(); constructor(public readonly kycId: string, public readonly sellerId: string) {} }
export class KycProfileUpdated implements DomainEvent { public readonly eventName = 'KycProfileUpdated'; public readonly occurredOn = new Date(); constructor(public readonly kycId: string, public readonly version: number) {} }
export class KycProfileArchived implements DomainEvent { public readonly eventName = 'KycProfileArchived'; public readonly occurredOn = new Date(); constructor(public readonly kycId: string) {} }
export class KycProfileRestored implements DomainEvent { public readonly eventName = 'KycProfileRestored'; public readonly occurredOn = new Date(); constructor(public readonly kycId: string) {} }
