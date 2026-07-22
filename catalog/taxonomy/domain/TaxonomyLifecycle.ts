import { TaxonomyStatus } from './ValueObjects';
export class TaxonomyLifecycle {
  constructor(public status: TaxonomyStatus = TaxonomyStatus.DRAFT) {}
  activate() { this.status = TaxonomyStatus.ACTIVE; }
  archive() { this.status = TaxonomyStatus.ARCHIVED; }
  restore() { this.status = TaxonomyStatus.DRAFT; }
}\n