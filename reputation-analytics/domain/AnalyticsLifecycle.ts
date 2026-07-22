export enum AnalyticsStatus { ACTIVE = 'ACTIVE', ARCHIVED = 'ARCHIVED' }
export class AnalyticsLifecycle {
  constructor(public status: AnalyticsStatus = AnalyticsStatus.ACTIVE) {}
  archive() { this.status = AnalyticsStatus.ARCHIVED; }
  restore() { this.status = AnalyticsStatus.ACTIVE; }
}\n