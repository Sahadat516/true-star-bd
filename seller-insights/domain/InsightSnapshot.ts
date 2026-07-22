import { SnapshotId } from './ValueObjects';
import { InsightMetric } from './InsightMetric';

export class InsightSnapshot {
  constructor(
    public readonly id: SnapshotId,
    public readonly metric: InsightMetric,
    public readonly timestamp: Date = new Date()
  ) {}
}\n