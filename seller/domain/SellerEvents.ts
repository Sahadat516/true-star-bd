export interface DomainEvent {
  eventName: string;
  occurredOn: Date;
}

export class SellerCreated implements DomainEvent { public readonly eventName = 'SellerCreated'; public readonly occurredOn = new Date(); constructor(public readonly sellerId: string, public readonly userId: string) {} }
export class SellerRegistrationStarted implements DomainEvent { public readonly eventName = 'SellerRegistrationStarted'; public readonly occurredOn = new Date(); constructor(public readonly userId: string) {} }
export class SellerRegistrationCompleted implements DomainEvent { public readonly eventName = 'SellerRegistrationCompleted'; public readonly occurredOn = new Date(); constructor(public readonly sellerId: string, public readonly userId: string) {} }
export class SellerOwnershipValidated implements DomainEvent { public readonly eventName = 'SellerOwnershipValidated'; public readonly occurredOn = new Date(); constructor(public readonly sellerId: string, public readonly userId: string) {} }

export class SellerActivated implements DomainEvent { public readonly eventName = 'SellerActivated'; public readonly occurredOn = new Date(); constructor(public readonly sellerId: string) {} }
export class SellerRestricted implements DomainEvent { public readonly eventName = 'SellerRestricted'; public readonly occurredOn = new Date(); constructor(public readonly sellerId: string, public readonly reason: string) {} }
export class SellerSuspended implements DomainEvent { public readonly eventName = 'SellerSuspended'; public readonly occurredOn = new Date(); constructor(public readonly sellerId: string, public readonly reason: string) {} }
export class SellerClosed implements DomainEvent { public readonly eventName = 'SellerClosed'; public readonly occurredOn = new Date(); constructor(public readonly sellerId: string) {} }
export class SellerArchived implements DomainEvent { public readonly eventName = 'SellerArchived'; public readonly occurredOn = new Date(); constructor(public readonly sellerId: string) {} }
export class SellerRestored implements DomainEvent { public readonly eventName = 'SellerRestored'; public readonly occurredOn = new Date(); constructor(public readonly sellerId: string) {} }
export class SellerLifecycleChanged implements DomainEvent { public readonly eventName = 'SellerLifecycleChanged'; public readonly occurredOn = new Date(); constructor(public readonly sellerId: string, public readonly from: string, public readonly to: string) {} }

// Status Management Events
export class SellerStatusChanged implements DomainEvent { public readonly eventName = 'SellerStatusChanged'; public readonly occurredOn = new Date(); constructor(public readonly sellerId: string, public readonly from: string, public readonly to: string) {} }
export class SellerVisibilityChanged implements DomainEvent { public readonly eventName = 'SellerVisibilityChanged'; public readonly occurredOn = new Date(); constructor(public readonly sellerId: string, public readonly from: string, public readonly to: string) {} }
export class SellerAvailabilityChanged implements DomainEvent { public readonly eventName = 'SellerAvailabilityChanged'; public readonly occurredOn = new Date(); constructor(public readonly sellerId: string, public readonly isAvailable: boolean) {} }
export class SellerFlagApplied implements DomainEvent { public readonly eventName = 'SellerFlagApplied'; public readonly occurredOn = new Date(); constructor(public readonly sellerId: string, public readonly flag: string) {} }
export class SellerFlagRemoved implements DomainEvent { public readonly eventName = 'SellerFlagRemoved'; public readonly occurredOn = new Date(); constructor(public readonly sellerId: string, public readonly flag: string) {} }
