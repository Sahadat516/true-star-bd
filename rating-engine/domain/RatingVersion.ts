import { RatingVersionId } from './ValueObjects';
export class RatingVersion {
  constructor(public version: RatingVersionId = new RatingVersionId(1)) {}
  increment() {
    this.version = new RatingVersionId(this.version.value + 1);
  }
}\n