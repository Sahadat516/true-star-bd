import { RatingPolicy } from '../../rating-engine/domain/RatingPolicy';
import { InvalidWeightConfiguration } from '../../rating-engine/domain/RatingErrors';

describe('RatingWeight', () => {
  it('should validate weights summing to 1.0', () => {
    expect(() => RatingPolicy.validateWeightConfiguration([0.2, 0.3, 0.4, 0.1])).not.toThrow();
  });
  it('should throw if weights do not sum to 1.0', () => {
    expect(() => RatingPolicy.validateWeightConfiguration([0.5, 0.5, 0.5])).toThrow(InvalidWeightConfiguration);
  });
});\n