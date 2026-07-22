import { ProductStatus } from './ValueObjects';
import { LifecycleViolation } from './ProductErrors';

export class ProductLifecycle {
  constructor(public status: ProductStatus = ProductStatus.DRAFT) {}

  publish() {
    if (this.status === ProductStatus.ARCHIVED) throw new LifecycleViolation("Cannot publish archived product.");
    this.status = ProductStatus.PUBLISHED;
  }

  archive() {
    this.status = ProductStatus.ARCHIVED;
  }

  restore() {
    this.status = ProductStatus.DRAFT;
  }
}\n