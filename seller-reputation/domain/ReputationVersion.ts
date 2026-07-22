import { ScoreVersion } from './ValueObjects';
export class ReputationVersion {
  constructor(public version: ScoreVersion = new ScoreVersion(1)) {}
  increment() {
    this.version = new ScoreVersion(this.version.value + 1);
  }
}\n