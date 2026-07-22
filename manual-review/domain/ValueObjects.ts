export type ReviewId = string;
export type CaseId = string;
export type AssignmentId = string;

export enum ReviewState {
  Queued = 'Queued',
  Assigned = 'Assigned',
  InReview = 'InReview',
  WaitingForInformation = 'WaitingForInformation',
  Escalated = 'Escalated',
  Approved = 'Approved',
  Rejected = 'Rejected',
  Archived = 'Archived'
}

export class ReviewAssignment {
  constructor(
    public readonly assignmentId: AssignmentId,
    public readonly reviewerId: string,
    public readonly assignedAt: Date = new Date(),
    public isReassigned: boolean = false
  ) {}
}

export class ReviewDecision {
  constructor(
    public readonly outcome: 'Approve' | 'Reject' | 'Escalate' | 'RequestInfo',
    public readonly reason: string,
    public readonly decidedBy: string,
    public readonly decidedAt: Date = new Date()
  ) {}
}

export class ReviewEvidence {
  constructor(
    public readonly documentId: string,
    public readonly notes: string, // Encrypted sensitive notes
    public readonly addedBy: string,
    public readonly addedAt: Date = new Date()
  ) {}
}
