import { RatingAggregate } from '../domain/RatingAggregate';
import { RatingRepository } from '../repository/RatingRepository';
import { RatingProfile } from '../domain/RatingProfile';
import { RatingDimension } from '../domain/RatingDimension';
import { RatingLifecycle } from '../domain/RatingLifecycle';
import { RatingVersion } from '../domain/RatingVersion';
import { RatingConfiguration } from '../domain/RatingConfiguration';
import { RatingWeight } from '../domain/RatingWeight';
import { RatingPolicy } from '../domain/RatingPolicy';
import { RatingValidationService } from '../domain/RatingValidationService';
import { RatingId, RatingReference, DimensionReference, WeightReference } from '../domain/ValueObjects';

export class RatingApplication {
  constructor(private readonly repository: RatingRepository) {}

  async createRating(transactionId: string, raterId: string, sellerId: string, comm: number, del: number, prod: number, supp: number): Promise<RatingAggregate> {
    const existing = await this.repository.countByTransactionId(transactionId);
    RatingPolicy.validateOneRatingPerTransaction(existing);

    const profile = new RatingProfile(new RatingId('rat-' + Date.now()), new RatingReference(transactionId), raterId, sellerId);
    const dimension = new RatingDimension(new DimensionReference('dim-1'), comm, del, prod, supp);
    const weight = new RatingWeight(new WeightReference('wt-1'), 0.2, 0.3, 0.4, 0.1);
    const config = new RatingConfiguration(weight);

    const aggregate = new RatingAggregate(profile, dimension, new RatingLifecycle(), new RatingVersion(), config);
    await this.repository.save(aggregate);
    return aggregate;
  }

  async updateRating(ratingId: string, comm: number, del: number, prod: number, supp: number): Promise<void> {
    const aggregate = await this.repository.findById(ratingId);
    if (!aggregate) throw new Error("Rating not found");

    const dimension = new RatingDimension(new DimensionReference('dim-2'), comm, del, prod, supp);
    aggregate.updateDimension(dimension);
    await this.repository.save(aggregate);
  }

  async archiveRating(ratingId: string): Promise<void> {
    const aggregate = await this.repository.findById(ratingId);
    if (!aggregate) throw new Error("Rating not found");
    
    aggregate.archive();
    await this.repository.save(aggregate);
  }

  async restoreRating(ratingId: string): Promise<void> {
    const aggregate = await this.repository.findById(ratingId);
    if (!aggregate) throw new Error("Rating not found");
    
    aggregate.restore();
    await this.repository.save(aggregate);
  }

  async getRating(ratingId: string): Promise<RatingAggregate | null> {
    return await this.repository.findById(ratingId);
  }

  async validateRating(ratingId: string): Promise<boolean> {
    const aggregate = await this.repository.findById(ratingId);
    if (!aggregate) return false;
    try {
      RatingValidationService.validateDimension(aggregate.dimension, aggregate.config);
      return true;
    } catch {
      return false;
    }
  }
}\n