import { DomainEvent } from '../../seller/domain/SellerEvents';

export class VerificationCreated implements DomainEvent { public readonly eventName = 'VerificationCreated'; public readonly occurredOn = new Date(); constructor(public readonly verificationId: string, public readonly sellerId: string) {} }
export class VerificationSubmitted implements DomainEvent { public readonly eventName = 'VerificationSubmitted'; public readonly occurredOn = new Date(); constructor(public readonly verificationId: string, public readonly sellerId: string) {} }
export class VerificationApproved implements DomainEvent { public readonly eventName = 'VerificationApproved'; public readonly occurredOn = new Date(); constructor(public readonly verificationId: string, public readonly sellerId: string) {} }
export class VerificationRejected implements DomainEvent { public readonly eventName = 'VerificationRejected'; public readonly occurredOn = new Date(); constructor(public readonly verificationId: string, public readonly sellerId: string, public readonly reason: string) {} }
export class VerificationArchived implements DomainEvent { public readonly eventName = 'VerificationArchived'; public readonly occurredOn = new Date(); constructor(public readonly verificationId: string, public readonly sellerId: string) {} }
