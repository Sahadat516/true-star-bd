import { ReputationPolicy } from '../../seller-reputation/domain/ReputationPolicy';
import { ReputationValidationFailed } from '../../seller-reputation/domain/ReputationErrors';

describe('ReputationPolicy', () => {
  it('should throw error if seller already has a profile', () => {
    expect(() => ReputationPolicy.validateOneProfilePerSeller(1)).toThrow(ReputationValidationFailed);
  });
  
  it('should not throw if seller has 0 profiles', () => {
    expect(() => ReputationPolicy.validateOneProfilePerSeller(0)).not.toThrow();
  });
});\n