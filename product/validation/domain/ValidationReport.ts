import { ValidationId, SeverityLevel } from './ValueObjects';
import { ValidationResult } from './ValidationResult';

export class ValidationReport {
  constructor(
    public readonly id: ValidationId,
    public readonly targetId: string,
    public results: ValidationResult[],
    public summary: { total: number; passed: number; failed: number; blockers: number; warnings: number },
    public timestamp: Date = new Date()
  ) {}
}\n