import { OperationsVersionId } from './ValueObjects';
export class OperationsVersion {
  constructor(public version: OperationsVersionId = new OperationsVersionId(1)) {}
  increment() { this.version = new OperationsVersionId(this.version.value + 1); }
}\n