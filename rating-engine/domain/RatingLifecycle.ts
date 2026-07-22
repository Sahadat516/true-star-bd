import { RatingAlreadyArchived } from './RatingErrors';
export enum RatingStatus { ACTIVE = 'ACTIVE', ARCHIVED = 'ARCHIVED' }
export class RatingLifecycle {
  constructor(public status: RatingStatus = RatingStatus.ACTIVE) {}
  archive() {
    if (this.status === RatingStatus.ARCHIVED) throw new RatingAlreadyArchived('Rating is already archived.');
    this.status = RatingStatus.ARCHIVED;
  }
  restore() {
    this.status = RatingStatus.ACTIVE;
  }
}\n