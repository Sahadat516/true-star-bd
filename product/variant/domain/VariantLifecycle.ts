import { VariantStatus } from './ValueObjects';
import { LifecycleViolation } from './VariantErrors';

export class VariantLifecycle {
  constructor(public status: VariantStatus = VariantStatus.DRAFT) {}

  activate() {
    if (this.status === VariantStatus.ARCHIVED) throw new LifecycleViolation("Cannot activate an archived variant.");
    this.status = VariantStatus.ACTIVE;
  }

  archive() {
    this.status = VariantStatus.ARCHIVED;
  }

  restore() {
    this.status = VariantStatus.DRAFT;
  }
}\n