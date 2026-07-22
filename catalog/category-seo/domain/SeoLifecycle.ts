import { SeoStatus } from './ValueObjects';

export class SeoLifecycle {
  constructor(public status: SeoStatus = SeoStatus.DRAFT) {}
  activate() { this.status = SeoStatus.ACTIVE; }
  archive() { this.status = SeoStatus.ARCHIVED; }
  restore() { this.status = SeoStatus.DRAFT; }
}\n