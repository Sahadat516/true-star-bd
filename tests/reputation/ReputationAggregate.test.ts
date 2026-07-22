import { ReputationAggregate } from '../../seller-reputation/domain/ReputationAggregate';
import { ReputationProfile } from '../../seller-reputation/domain/ReputationProfile';
import { TrustScore } from '../../seller-reputation/domain/TrustScore';
import { ReputationLifecycle } from '../../seller-reputation/domain/ReputationLifecycle';
import { ReputationMetadata } from '../../seller-reputation/domain/ReputationMetadata';
import { ReputationVersion } from '../../seller-reputation/domain/ReputationVersion';
import { ReputationId, TrustScoreId } from '../../seller-reputation/domain/ValueObjects';

describe('ReputationAggregate', () => {
  it('should update score correctly and increment version', () => {
    const profile = new ReputationProfile(new ReputationId('1'), 's1', 'st1');
    const score = new TrustScore(new TrustScoreId('ts1'), 100, new Date());
    const aggregate = new ReputationAggregate(
      profile, score, new ReputationLifecycle(),
      new ReputationMetadata('G', new Date(), new Date(), []), new ReputationVersion()
    );
    
    expect(aggregate.version.version.value).toBe(1);
    const newScore = new TrustScore(new TrustScoreId('ts1'), 85, new Date());
    aggregate.updateScore(newScore);
    
    expect(aggregate.trustScore.score).toBe(85);
    expect(aggregate.version.version.value).toBe(2);
    expect(aggregate.metadata.auditLog.length).toBe(1);
  });
});\n