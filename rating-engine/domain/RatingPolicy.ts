import { DuplicateTransactionRating, InvalidWeightConfiguration, InvalidRatingValue } from './RatingErrors';
export class RatingPolicy {
  static validateOneRatingPerTransaction(existingRatingsCount: number) {
    if (existingRatingsCount > 0) {
      throw new DuplicateTransactionRating('A rating already exists for this transaction.');
    }
  }
  static validateWeightConfiguration(weights: number[]) {
    const sum = weights.reduce((a, b) => a + b, 0);
    if (Math.abs(sum - 1.0) > 0.001) {
      throw new InvalidWeightConfiguration('Weights must sum up to exactly 1.0');
    }
  }
  static validateRatingRange(value: number, min: number, max: number) {
    if (value < min || value > max || !Number.isInteger(value)) {
      throw new InvalidRatingValue(`Rating value must be an integer between ${min} and ${max}`);
    }
  }
}\n