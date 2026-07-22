import { ValidationReport } from './ValidationReport';
import { ComplianceId } from './ValueObjects';

export class ComplianceCheck {
  constructor(
    public readonly id: ComplianceId,
    public readonly reportId: string,
    public isCompliant: boolean,
    public certificationMark: string | null = null
  ) {}
}\n