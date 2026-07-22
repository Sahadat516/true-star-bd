import { RatingAggregate } from '../../rating-engine/domain/RatingAggregate';
import { RatingProfile } from '../../rating-engine/domain/RatingProfile';
import { RatingDimension } from '../../rating-engine/domain/RatingDimension';
import { RatingLifecycle } from '../../rating-engine/domain/RatingLifecycle';
import { RatingVersion } from '../../rating-engine/domain/RatingVersion';
import { RatingConfiguration } from '../../rating-engine/domain/RatingConfiguration';
import { RatingWeight } from '../../rating-engine/domain/RatingWeight';
import { RatingId, RatingReference, DimensionReference, WeightReference } from '../../rating-engine/domain/ValueObjects';
import { InvalidRatingValue } from '../../rating-engine/domain/RatingErrors';

describe('RatingAggregate', () => {
  it('should calculate weighted score correctly', () => {
    const profile = new RatingProfile(new RatingId('1'), new RatingReference('tx1'), 'r1', 's1');
    const dimension = new RatingDimension(new DimensionReference('d1'), 5, 4, 3, 2);
    // Weights: comm: 0.2, del: 0.3, prod: 0.4, supp: 0.1
    // Score: (5*0.2) + (4*0.3) + (3*0.4) + (2*0.1) = 1.0 + 1.2 + 1.2 + 0.2 = 3.6
    const config = new RatingConfiguration(new RatingWeight(new WeightReference('w1')));
    
    const aggregate = new RatingAggregate(profile, dimension, new RatingLifecycle(), new RatingVersion(), config);
    expect(aggregate.weightedScore).toBeCloseTo(3.6);
  });
  
  it('should throw error for out of bound ratings', () => {
    const profile = new RatingProfile(new RatingId('1'), new RatingReference('tx1'), 'r1', 's1');
    const dimension = new RatingDimension(new DimensionReference('d1'), 6, 4, 3, 2); // 6 is out of bounds
    const config = new RatingConfiguration(new RatingWeight(new WeightReference('w1')));
    
    expect(() => {
      new RatingAggregate(profile, dimension, new RatingLifecycle(), new RatingVersion(), config);
    }).toThrow(InvalidRatingValue);
  });
});\n