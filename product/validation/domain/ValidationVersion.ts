import { ValidationVersionId } from './ValueObjects';
export class ValidationVersion {
  constructor(public version: ValidationVersionId = new ValidationVersionId(1)) {}
  increment() { this.version = new ValidationVersionId(this.version.value + 1); }
}\n