import { DomainEvent } from '../../seller/domain/SellerEvents';

export class SeoProfileCreated implements DomainEvent { public readonly eventName = 'SeoProfileCreated'; public readonly occurredOn = new Date(); constructor(public readonly seoId: string, public readonly storeId: string) {} }
export class SeoProfileUpdated implements DomainEvent { public readonly eventName = 'SeoProfileUpdated'; public readonly occurredOn = new Date(); constructor(public readonly seoId: string) {} }
export class SeoProfileArchived implements DomainEvent { public readonly eventName = 'SeoProfileArchived'; public readonly occurredOn = new Date(); constructor(public readonly seoId: string) {} }
export class SeoProfileRestored implements DomainEvent { public readonly eventName = 'SeoProfileRestored'; public readonly occurredOn = new Date(); constructor(public readonly seoId: string) {} }
export class SeoVersionChanged implements DomainEvent { public readonly eventName = 'SeoVersionChanged'; public readonly occurredOn = new Date(); constructor(public readonly seoId: string, public readonly newVersion: number) {} }
