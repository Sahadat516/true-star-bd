import { DomainEvent } from '../../seller/domain/SellerEvents';

export class ThemeCreated implements DomainEvent { public readonly eventName = 'ThemeCreated'; public readonly occurredOn = new Date(); constructor(public readonly themeId: string, public readonly storeId: string) {} }
export class ThemeUpdated implements DomainEvent { public readonly eventName = 'ThemeUpdated'; public readonly occurredOn = new Date(); constructor(public readonly themeId: string) {} }
export class ThemeActivated implements DomainEvent { public readonly eventName = 'ThemeActivated'; public readonly occurredOn = new Date(); constructor(public readonly themeId: string, public readonly storeId: string) {} }
export class ThemeArchived implements DomainEvent { public readonly eventName = 'ThemeArchived'; public readonly occurredOn = new Date(); constructor(public readonly themeId: string) {} }
export class ThemeVersionChanged implements DomainEvent { public readonly eventName = 'ThemeVersionChanged'; public readonly occurredOn = new Date(); constructor(public readonly themeId: string, public readonly newVersion: number) {} }
