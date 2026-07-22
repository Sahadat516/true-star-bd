import { DomainEvent } from '../SellerEvents';

export class SellerPreferencesCreated implements DomainEvent { public readonly eventName = 'SellerPreferencesCreated'; public readonly occurredOn = new Date(); constructor(public readonly sellerId: string) {} }
export class SellerPreferencesUpdated implements DomainEvent { public readonly eventName = 'SellerPreferencesUpdated'; public readonly occurredOn = new Date(); constructor(public readonly sellerId: string, public readonly version: number) {} }
export class SellerPreferencesReset implements DomainEvent { public readonly eventName = 'SellerPreferencesReset'; public readonly occurredOn = new Date(); constructor(public readonly sellerId: string) {} }
export class SellerPreferenceVersionChanged implements DomainEvent { public readonly eventName = 'SellerPreferenceVersionChanged'; public readonly occurredOn = new Date(); constructor(public readonly sellerId: string, public readonly oldVersion: number, public readonly newVersion: number) {} }
