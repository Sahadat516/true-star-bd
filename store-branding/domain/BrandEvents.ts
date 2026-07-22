import { DomainEvent } from '../../seller/domain/SellerEvents';

export class BrandCreated implements DomainEvent { public readonly eventName = 'BrandCreated'; public readonly occurredOn = new Date(); constructor(public readonly brandId: string, public readonly storeId: string) {} }
export class BrandUpdated implements DomainEvent { public readonly eventName = 'BrandUpdated'; public readonly occurredOn = new Date(); constructor(public readonly brandId: string) {} }
export class BrandArchived implements DomainEvent { public readonly eventName = 'BrandArchived'; public readonly occurredOn = new Date(); constructor(public readonly brandId: string) {} }
export class BrandRestored implements DomainEvent { public readonly eventName = 'BrandRestored'; public readonly occurredOn = new Date(); constructor(public readonly brandId: string) {} }
export class BrandVersionChanged implements DomainEvent { public readonly eventName = 'BrandVersionChanged'; public readonly occurredOn = new Date(); constructor(public readonly brandId: string, public readonly newVersion: number) {} }
