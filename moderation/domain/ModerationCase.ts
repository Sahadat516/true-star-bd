import { ModerationId, TargetReference } from './ValueObjects';

export enum ModerationState { PENDING = 'PENDING', IN_REVIEW = 'IN_REVIEW', APPROVED = 'APPROVED', REJECTED = 'REJECTED', ESCALATED = 'ESCALATED', ARCHIVED = 'ARCHIVED' }

export class ModerationCase {
  constructor(
    public readonly id: ModerationId,
    public readonly targetReference: TargetReference,
    public readonly reason: string,
    public state: ModerationState = ModerationState.PENDING,
    public createdAt: Date = new Date()
  ) {}

  startReview() {
    if (this.state !== ModerationState.PENDING && this.state !== ModerationState.ESCALATED) {
      throw new Error('Invalid state transition to IN_REVIEW');
    }
    this.state = ModerationState.IN_REVIEW;
  }
}\n