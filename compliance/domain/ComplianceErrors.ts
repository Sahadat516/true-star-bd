import { BaseError } from '../../seller/domain/SellerErrors';

export class ComplianceRuleViolation extends BaseError { constructor(ruleId: string) { super('COMPLIANCE_RULE_VIOLATION', `Critical compliance rule failed: ${ruleId}`); } }
