import { AnalyticsVersionId } from './ValueObjects';
export class AnalyticsVersion {
  constructor(public version: AnalyticsVersionId = new AnalyticsVersionId(1)) {}
  increment() { this.version = new AnalyticsVersionId(this.version.value + 1); }
}\n