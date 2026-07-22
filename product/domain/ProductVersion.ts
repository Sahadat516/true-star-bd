import { ProductVersionId } from './ValueObjects';
export class ProductVersion {
  constructor(public version: ProductVersionId = new ProductVersionId(1)) {}
  increment() { this.version = new ProductVersionId(this.version.value + 1); }
}\n