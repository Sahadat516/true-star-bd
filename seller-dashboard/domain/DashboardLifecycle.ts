export enum DashboardStatus { ACTIVE = 'ACTIVE', ARCHIVED = 'ARCHIVED' }
export class DashboardLifecycle {
  constructor(public status: DashboardStatus = DashboardStatus.ACTIVE) {}
  archive() { this.status = DashboardStatus.ARCHIVED; }
  restore() { this.status = DashboardStatus.ACTIVE; }
}\n