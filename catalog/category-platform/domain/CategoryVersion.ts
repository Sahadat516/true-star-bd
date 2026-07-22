import { CategoryVersionId } from './ValueObjects';
export class CategoryVersion {
  constructor(public version: CategoryVersionId = new CategoryVersionId(1)) {}
  increment() { this.version = new CategoryVersionId(this.version.value + 1); }
}\n