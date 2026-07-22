export enum InsightStatus { ACTIVE = 'ACTIVE', ARCHIVED = 'ARCHIVED' }
export class InsightLifecycle {
  constructor(public status: InsightStatus = InsightStatus.ACTIVE) {}
  archive() { this.status = InsightStatus.ARCHIVED; }
  restore() { this.status = InsightStatus.ACTIVE; }
}\n