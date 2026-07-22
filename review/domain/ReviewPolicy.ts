import { DuplicateReview, InvalidReviewContent, InvalidSellerReply } from './ReviewErrors';
import { ReviewContent } from './ReviewContent';

export class ReviewPolicy {
  static validateOneReviewPerOrder(existingReviewsCount: number) {
    if (existingReviewsCount > 0) {
      throw new DuplicateReview('A review already exists for this order.');
    }
  }

  static validateReviewLength(content: ReviewContent) {
    if (content.title.length < 3 || content.title.length > 100) {
      throw new InvalidReviewContent('Title must be between 3 and 100 characters.');
    }
    if (content.body.length < 10 || content.body.length > 2000) {
      throw new InvalidReviewContent('Body must be between 10 and 2000 characters.');
    }
  }

  static validateOneReplyPerReview(existingReply?: any) {
    if (existingReply) {
      throw new InvalidSellerReply('A seller reply already exists for this review.');
    }
  }
}\n