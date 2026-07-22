import { ReviewPolicy } from './ReviewPolicy';
import { ReviewContent } from './ReviewContent';

export class ReviewValidationService {
  static validateContent(content: ReviewContent) {
    ReviewPolicy.validateReviewLength(content);
  }
}\n