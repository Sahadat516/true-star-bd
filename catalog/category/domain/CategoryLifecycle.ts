import { CategoryStatus } from './ValueObjects';

export class CategoryLifecycle {
  constructor(public status: CategoryStatus = CategoryStatus.DRAFT) {}
  activate() { this.status = CategoryStatus.ACTIVE; }
  archive() { this.status = CategoryStatus.ARCHIVED; }
  restore() { this.status = CategoryStatus.DRAFT; }
}\n