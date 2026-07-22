import { LocalizationStatus } from './ValueObjects';

export class LocalizationLifecycle {
  constructor(public status: LocalizationStatus = LocalizationStatus.DRAFT) {}
  activate() { this.status = LocalizationStatus.ACTIVE; }
  archive() { this.status = LocalizationStatus.ARCHIVED; }
  restore() { this.status = LocalizationStatus.DRAFT; }
}\n