import { SeoVersionId } from './ValueObjects';
export class SeoVersion {
  constructor(public version: SeoVersionId = new SeoVersionId(1)) {}
  increment() { this.version = new SeoVersionId(this.version.value + 1); }
}\n