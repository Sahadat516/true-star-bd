import { BatchId } from './ValueObjects';
export class JobBatch {
  constructor(
    public readonly id: BatchId,
    public totalRecords: number = 0,
    public processedRecords: number = 0
  ) {}
}\n