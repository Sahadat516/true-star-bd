export enum ReviewStatus { PENDING = 'PENDING', ACTIVE = 'ACTIVE', ARCHIVED = 'ARCHIVED', REJECTED = 'REJECTED' }
export class ReviewLifecycle {
  constructor(public status: ReviewStatus = ReviewStatus.PENDING) {}
  activate() { this.status = ReviewStatus.ACTIVE; }
  archive() { this.status = ReviewStatus.ARCHIVED; }
  restore() { this.status = ReviewStatus.ACTIVE; }
  reject() { this.status = ReviewStatus.REJECTED; }
}\n