export interface ValidationEvent { type: string; timestamp: Date; }
export class ValidationRuleCreated implements ValidationEvent { type = 'ValidationRuleCreated'; constructor(public readonly ruleId: string, public timestamp: Date = new Date()) {} }
export class ValidationRuleUpdated implements ValidationEvent { type = 'ValidationRuleUpdated'; constructor(public readonly ruleId: string, public timestamp: Date = new Date()) {} }
export class RuleSetCreated implements ValidationEvent { type = 'RuleSetCreated'; constructor(public readonly ruleSetId: string, public timestamp: Date = new Date()) {} }
export class ValidationCompleted implements ValidationEvent { type = 'ValidationCompleted'; constructor(public readonly targetId: string, public timestamp: Date = new Date()) {} }
export class ValidationReportGenerated implements ValidationEvent { type = 'ValidationReportGenerated'; constructor(public readonly reportId: string, public timestamp: Date = new Date()) {} }\n