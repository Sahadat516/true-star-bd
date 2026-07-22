export enum ReputationStatus {
  ACTIVE = 'ACTIVE',
  ARCHIVED = 'ARCHIVED',
  SUSPENDED = 'SUSPENDED'
}
export class ReputationLifecycle {
  constructor(public status: ReputationStatus = ReputationStatus.ACTIVE) {}
  
  archive() {
    this.status = ReputationStatus.ARCHIVED;
  }
  
  restore() {
    this.status = ReputationStatus.ACTIVE;
  }
}\n