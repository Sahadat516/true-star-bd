import { VerificationStatus } from './ValueObjects';

export class VerificationPolicy {
  public canSubmit(currentStatus: VerificationStatus): boolean {
    return [VerificationStatus.Draft, VerificationStatus.PendingSubmission, VerificationStatus.Rejected].includes(currentStatus);
  }

  public canReview(currentStatus: VerificationStatus): boolean {
    return [VerificationStatus.Submitted, VerificationStatus.PendingReview].includes(currentStatus);
  }

  public canArchive(currentStatus: VerificationStatus): boolean {
    return currentStatus !== VerificationStatus.Archived;
  }
}
