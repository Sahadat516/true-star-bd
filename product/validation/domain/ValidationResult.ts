import { ValidationResultId, RuleId, SeverityLevel } from './ValueObjects';

export class ValidationResult {
  constructor(
    public readonly id: ValidationResultId,
    public readonly ruleId: RuleId,
    public passed: boolean,
    public severity: SeverityLevel,
    public message: string
  ) {}
}\n