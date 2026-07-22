import { MediaStatus } from './ValueObjects';
import { LifecycleViolation } from './MediaErrors';

export class MediaLifecycle {
  constructor(public status: MediaStatus = MediaStatus.DRAFT) {}

  publish() {
    if (this.status === MediaStatus.ARCHIVED) throw new LifecycleViolation("Cannot publish archived media.");
    this.status = MediaStatus.PUBLISHED;
  }

  archive() {
    this.status = MediaStatus.ARCHIVED;
  }

  restore() {
    this.status = MediaStatus.DRAFT;
  }
}\n