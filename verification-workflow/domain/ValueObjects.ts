export type WorkflowId = string;
export type WorkflowVersion = number;
export type CheckpointId = string;
export type ExecutionReference = string;

export enum WorkflowState {
  Draft = 'Draft',
  EligibilityCheck = 'EligibilityCheck',
  ProfileValidation = 'ProfileValidation',
  DocumentValidation = 'DocumentValidation',
  PendingSubmission = 'PendingSubmission',
  Submitted = 'Submitted',
  PendingAutomaticEvaluation = 'PendingAutomaticEvaluation',
  PendingManualReview = 'PendingManualReview',
  Approved = 'Approved',
  Rejected = 'Rejected',
  Appealed = 'Appealed',
  Archived = 'Archived'
}

export interface WorkflowContext {
  sellerId: string;
  verificationId: string;
  kycProfileId?: string;
  businessProfileId?: string;
  documentIds?: string[];
  metadata: Record<string, any>;
}

export interface WorkflowSnapshot {
  state: WorkflowState;
  context: WorkflowContext;
  version: WorkflowVersion;
  updatedAt: Date;
}
