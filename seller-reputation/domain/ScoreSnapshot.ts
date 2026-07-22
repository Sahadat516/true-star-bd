import { SnapshotReference, ScoreVersion } from './ValueObjects';
export class ScoreSnapshot {
  constructor(
    public readonly reference: SnapshotReference,
    public readonly version: ScoreVersion,
    public readonly scoreData: any,
    public readonly createdAt: Date
  ) {}
}\n