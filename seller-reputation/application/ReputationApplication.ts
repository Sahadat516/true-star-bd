import { ReputationAggregate } from '../domain/ReputationAggregate';
import { ReputationRepository } from '../repository/ReputationRepository';
import { ReputationProfile } from '../domain/ReputationProfile';
import { ReputationId, TrustScoreId } from '../domain/ValueObjects';
import { TrustScore } from '../domain/TrustScore';
import { ReputationLifecycle } from '../domain/ReputationLifecycle';
import { ReputationMetadata } from '../domain/ReputationMetadata';
import { ReputationVersion } from '../domain/ReputationVersion';
import { ReputationPolicy } from '../domain/ReputationPolicy';

export class ReputationApplication {
  constructor(private readonly repository: ReputationRepository) {}

  async createReputation(sellerId: string, storeId: string): Promise<ReputationAggregate> {
    const existingCount = await this.repository.countBySellerId(sellerId);
    ReputationPolicy.validateOneProfilePerSeller(existingCount);

    const profile = new ReputationProfile(new ReputationId(sellerId + "-rep"), sellerId, storeId);
    const score = new TrustScore(new TrustScoreId(sellerId + "-score"), 100, new Date());
    const aggregate = new ReputationAggregate(
      profile,
      score,
      new ReputationLifecycle(),
      new ReputationMetadata("GLOBAL", new Date(), new Date(), ["Profile created"]),
      new ReputationVersion()
    );

    await this.repository.save(aggregate);
    return aggregate;
  }

  async updateReputation(reputationId: string, newScore: number): Promise<void> {
    const aggregate = await this.repository.findById(reputationId);
    if (!aggregate) throw new Error("Reputation not found");
    
    const score = new TrustScore(new TrustScoreId(reputationId + "-score"), newScore, new Date());
    aggregate.updateScore(score);
    await this.repository.save(aggregate);
  }

  async archiveReputation(reputationId: string): Promise<void> {
    const aggregate = await this.repository.findById(reputationId);
    if (!aggregate) throw new Error("Reputation not found");
    
    aggregate.archive();
    await this.repository.save(aggregate);
  }

  async restoreReputation(reputationId: string): Promise<void> {
    const aggregate = await this.repository.findById(reputationId);
    if (!aggregate) throw new Error("Reputation not found");
    
    aggregate.restore();
    await this.repository.save(aggregate);
  }

  async getReputation(reputationId: string): Promise<ReputationAggregate | null> {
    return await this.repository.findById(reputationId);
  }

  async validateReputation(reputationId: string): Promise<boolean> {
    const aggregate = await this.repository.findById(reputationId);
    return aggregate !== null;
  }
}\n