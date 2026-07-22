import { LocalizationVersionId } from './ValueObjects';
export class LocalizationVersion {
  constructor(public version: LocalizationVersionId = new LocalizationVersionId(1)) {}
  increment() { this.version = new LocalizationVersionId(this.version.value + 1); }
}\n