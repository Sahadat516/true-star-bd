import { InsightVersionId } from './ValueObjects';
export class InsightVersion {
  constructor(public version: InsightVersionId = new InsightVersionId(1)) {}
  increment() { this.version = new InsightVersionId(this.version.value + 1); }
}\n