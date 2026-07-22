import { ReviewVersionId } from './ValueObjects';
export class ReviewVersion {
  constructor(public version: ReviewVersionId = new ReviewVersionId(1)) {}
  increment() { this.version = new ReviewVersionId(this.version.value + 1); }
}\n