import { DomainEvent } from '../../seller/domain/SellerEvents';

export class StoreCreated implements DomainEvent { public readonly eventName = 'StoreCreated'; public readonly occurredOn = new Date(); constructor(public readonly storeId: string, public readonly sellerId: string) {} }
export class StoreActivated implements DomainEvent { public readonly eventName = 'StoreActivated'; public readonly occurredOn = new Date(); constructor(public readonly storeId: string) {} }
export class StoreArchived implements DomainEvent { public readonly eventName = 'StoreArchived'; public readonly occurredOn = new Date(); constructor(public readonly storeId: string) {} }
export class StoreRestored implements DomainEvent { public readonly eventName = 'StoreRestored'; public readonly occurredOn = new Date(); constructor(public readonly storeId: string) {} }
export class StoreVisibilityChanged implements DomainEvent { public readonly eventName = 'StoreVisibilityChanged'; public readonly occurredOn = new Date(); constructor(public readonly storeId: string, public readonly isPublic: boolean) {} }
