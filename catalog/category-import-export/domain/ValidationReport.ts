import { ValidationReportId } from './ValueObjects';
import { ConflictReport } from './ConflictReport';

export class ValidationReport {
  constructor(
    public readonly id: ValidationReportId,
    public isValid: boolean = false,
    public conflicts: ConflictReport[] = []
  ) {}
}\n