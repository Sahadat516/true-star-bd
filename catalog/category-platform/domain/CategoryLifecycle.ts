import { PublicationState, ApprovalState } from './ValueObjects';
import { InvalidPublicationState } from './CategoryPlatformErrors';

export class CategoryLifecycle {
  constructor(
    public publicationState: PublicationState = PublicationState.DRAFT,
    public approvalState: ApprovalState = ApprovalState.PENDING
  ) {}

  publish() {
    if (this.approvalState !== ApprovalState.APPROVED) {
      throw new InvalidPublicationState("Cannot publish a category that is not approved.");
    }
    if (this.publicationState === PublicationState.ARCHIVED) {
      throw new InvalidPublicationState("Cannot publish an archived category.");
    }
    this.publicationState = PublicationState.PUBLISHED;
  }

  archive() {
    this.publicationState = PublicationState.ARCHIVED;
  }

  restore() {
    this.publicationState = PublicationState.DRAFT;
  }
}\n