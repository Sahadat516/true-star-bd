export class ValidationRuleAlreadyExists extends Error { constructor(message: string) { super(message); this.name = "ValidationRuleAlreadyExists"; } }
export class InvalidRuleConfiguration extends Error { constructor(message: string) { super(message); this.name = "InvalidRuleConfiguration"; } }
export class RuleDependencyViolation extends Error { constructor(message: string) { super(message); this.name = "RuleDependencyViolation"; } }
export class ValidationPipelineFailed extends Error { constructor(message: string) { super(message); this.name = "ValidationPipelineFailed"; } }
export class ComplianceViolation extends Error { constructor(message: string) { super(message); this.name = "ComplianceViolation"; } }
export class ValidationEngineFailed extends Error { constructor(message: string) { super(message); this.name = "ValidationEngineFailed"; } }\n