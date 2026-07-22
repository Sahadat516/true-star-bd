import { CatalogStatus } from './ValueObjects';
import { CatalogLifecycleViolation } from './CatalogErrors';

export class CatalogLifecycle {
  constructor(public status: CatalogStatus = CatalogStatus.DRAFT) {}

  activate() {
    if (this.status === CatalogStatus.ARCHIVED) throw new CatalogLifecycleViolation("Cannot activate archived catalog");
    this.status = CatalogStatus.ACTIVE;
  }

  archive() {
    this.status = CatalogStatus.ARCHIVED;
  }

  restore() {
    this.status = CatalogStatus.DRAFT;
  }
}\n