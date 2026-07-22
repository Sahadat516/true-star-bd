import { DomainEvent } from '../../seller/domain/SellerEvents';

export class ComplianceEvaluated implements DomainEvent { public readonly eventName = 'ComplianceEvaluated'; public readonly occurredOn = new Date(); constructor(public readonly complianceId: string, public readonly ruleId: string) {} }
export class CompliancePassed implements DomainEvent { public readonly eventName = 'CompliancePassed'; public readonly occurredOn = new Date(); constructor(public readonly complianceId: string) {} }
export class ComplianceFailed implements DomainEvent { public readonly eventName = 'ComplianceFailed'; public readonly occurredOn = new Date(); constructor(public readonly complianceId: string, public readonly reason: string) {} }
