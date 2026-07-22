export enum NotificationStatus { ACTIVE = 'ACTIVE', ARCHIVED = 'ARCHIVED' }
export class Lifecycle {
  constructor(public status: NotificationStatus = NotificationStatus.ACTIVE) {}
  archive() { this.status = NotificationStatus.ARCHIVED; }
  restore() { this.status = NotificationStatus.ACTIVE; }
}\n