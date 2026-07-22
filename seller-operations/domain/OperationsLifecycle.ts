export enum OperationsStatus { ACTIVE = 'ACTIVE', ARCHIVED = 'ARCHIVED' }
export class OperationsLifecycle {
  constructor(public status: OperationsStatus = OperationsStatus.ACTIVE) {}
  archive() { this.status = OperationsStatus.ARCHIVED; }
  restore() { this.status = OperationsStatus.ACTIVE; }
}\n