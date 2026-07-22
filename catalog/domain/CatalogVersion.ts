import { CatalogVersionId } from './ValueObjects';
export class CatalogVersion {
  constructor(public version: CatalogVersionId = new CatalogVersionId(1)) {}
  increment() { this.version = new CatalogVersionId(this.version.value + 1); }
}\n