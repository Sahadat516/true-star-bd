import { ReviewState } from './ValueObjects';

export class ReviewHistory {
  constructor(
    public readonly id: string,
    public readonly caseId: string,
    public readonly version: number,
    public readonly previousState: ReviewState | null,
    public readonly newState: ReviewState,
    public readonly actor: string,
    public readonly traceId: string,
    public readonly timestamp: Date = new Date()
  ) {}
}
