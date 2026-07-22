import { DomainEvent } from '../SellerEvents';

export class SellerSettingsCreated implements DomainEvent { public readonly eventName = 'SellerSettingsCreated'; public readonly occurredOn = new Date(); constructor(public readonly sellerId: string) {} }
export class SellerSettingsUpdated implements DomainEvent { public readonly eventName = 'SellerSettingsUpdated'; public readonly occurredOn = new Date(); constructor(public readonly sellerId: string, public readonly version: number) {} }
export class SellerSettingsReset implements DomainEvent { public readonly eventName = 'SellerSettingsReset'; public readonly occurredOn = new Date(); constructor(public readonly sellerId: string) {} }
export class SellerSettingsVersionChanged implements DomainEvent { public readonly eventName = 'SellerSettingsVersionChanged'; public readonly occurredOn = new Date(); constructor(public readonly sellerId: string, public readonly oldVersion: number, public readonly newVersion: number) {} }
