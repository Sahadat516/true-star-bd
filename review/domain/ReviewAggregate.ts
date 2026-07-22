import { ReviewProfile } from './ReviewProfile';
import { ReviewContent } from './ReviewContent';
import { ReviewMetadata } from './ReviewMetadata';
import { ReviewLifecycle } from './ReviewLifecycle';
import { ReviewVersion } from './ReviewVersion';
import { ReviewValidationService } from './ReviewValidationService';
import { SellerReplyReference } from './ValueObjects';
import { InvalidSellerReply } from './ReviewErrors';

export class ReviewAggregate {
  constructor(
    public readonly profile: ReviewProfile,
    public content: ReviewContent,
    public metadata: ReviewMetadata,
    public lifecycle: ReviewLifecycle,
    public version: ReviewVersion
  ) {
    ReviewValidationService.validateContent(this.content);
  }

  updateContent(title: string, body: string) {
    this.content.update(title, body);
    ReviewValidationService.validateContent(this.content);
    this.version.increment();
  }

  addSellerReply(reply: SellerReplyReference) {
    if (this.content.sellerReply) {
      throw new InvalidSellerReply('A seller reply already exists.');
    }
    this.content.addSellerReply(reply);
    this.version.increment();
  }

  report() {
    this.metadata.incrementReport();
  }

  archive() {
    this.lifecycle.archive();
    this.version.increment();
  }

  restore() {
    this.lifecycle.restore();
    this.version.increment();
  }
}\n