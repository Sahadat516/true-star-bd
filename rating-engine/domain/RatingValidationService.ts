import { RatingPolicy } from './RatingPolicy';
import { RatingDimension } from './RatingDimension';
import { RatingConfiguration } from './RatingConfiguration';

export class RatingValidationService {
  static validateDimension(dimension: RatingDimension, config: RatingConfiguration) {
    RatingPolicy.validateRatingRange(dimension.communication, config.minimumRating, config.maximumRating);
    RatingPolicy.validateRatingRange(dimension.delivery, config.minimumRating, config.maximumRating);
    RatingPolicy.validateRatingRange(dimension.productAccuracy, config.minimumRating, config.maximumRating);
    RatingPolicy.validateRatingRange(dimension.support, config.minimumRating, config.maximumRating);
  }
}\n