export type VerificationId = string;
export type VerificationReference = string;
export type VerificationCode = string;
export type VerificationVersion = number;

export enum VerificationStatus {
  Draft = 'Draft',
  PendingSubmission = 'PendingSubmission',
  Submitted = 'Submitted',
  PendingReview = 'PendingReview',
  Approved = 'Approved',
  Rejected = 'Rejected',
  Expired = 'Expired',
  Archived = 'Archived'
}

export enum VerificationLevel {
  Level1_Basic = 'Level1_Basic',
  Level2_Identity = 'Level2_Identity',
  Level3_Business = 'Level3_Business'
}

export enum VerificationType {
  Individual = 'Individual',
  Corporate = 'Corporate'
}

export interface VerificationMetadata {
  providerId?: string;
  externalReference?: string;
  notes?: string;
}

export interface VerificationWorkflowReference {
  workflowId: string;
  step: string;
}
