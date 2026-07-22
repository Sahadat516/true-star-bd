import { VariantVersionId } from './ValueObjects';
export class VariantVersion {
  constructor(public version: VariantVersionId = new VariantVersionId(1)) {}
  increment() { this.version = new VariantVersionId(this.version.value + 1); }
}\n