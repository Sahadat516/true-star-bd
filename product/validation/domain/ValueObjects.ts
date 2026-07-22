export class ValidationId { constructor(public readonly value: string) {} }
export class RuleId { constructor(public readonly value: string) {} }
export class RuleSetId { constructor(public readonly value: string) {} }
export class PolicyId { constructor(public readonly value: string) {} }
export class ValidationResultId { constructor(public readonly value: string) {} }
export class ComplianceId { constructor(public readonly value: string) {} }
export class ValidationVersionId { constructor(public readonly value: number) {} }

export enum SeverityLevel { INFO = 'INFO', WARNING = 'WARNING', BLOCKER = 'BLOCKER' }\n