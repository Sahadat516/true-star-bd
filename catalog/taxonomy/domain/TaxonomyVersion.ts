import { TaxonomyVersionId } from './ValueObjects';
export class TaxonomyVersion {
  constructor(public version: TaxonomyVersionId = new TaxonomyVersionId(1)) {}
  increment() { this.version = new TaxonomyVersionId(this.version.value + 1); }
}\n