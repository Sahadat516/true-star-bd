import { MediaVersionId } from './ValueObjects';
export class MediaVersion {
  constructor(public version: MediaVersionId = new MediaVersionId(1)) {}
  increment() { this.version = new MediaVersionId(this.version.value + 1); }
}\n