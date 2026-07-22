import { DashboardVersionId } from './ValueObjects';
export class DashboardVersion {
  constructor(public version: DashboardVersionId = new DashboardVersionId(1)) {}
  increment() { this.version = new DashboardVersionId(this.version.value + 1); }
}\n