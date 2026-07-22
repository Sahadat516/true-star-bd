import { RatingPolicy } from '../../rating-engine/domain/RatingPolicy';
import { DuplicateTransactionRating } from '../../rating-engine/domain/RatingErrors';

describe('RatingValidation', () => {
  it('should prevent duplicate transaction ratings', () => {
    expect(() => RatingPolicy.validateOneRatingPerTransaction(1)).toThrow(DuplicateTransactionRating);
  });
  it('should allow new transaction rating', () => {
    expect(() => RatingPolicy.validateOneRatingPerTransaction(0)).not.toThrow();
  });
});\n