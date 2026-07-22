import { RatingProfile } from './RatingProfile';
import { RatingDimension } from './RatingDimension';
import { RatingLifecycle, RatingStatus } from './RatingLifecycle';
import { RatingVersion } from './RatingVersion';
import { RatingConfiguration } from './RatingConfiguration';
import { RatingValidationService } from './RatingValidationService';
import { RatingAlreadyArchived } from './RatingErrors';

export class RatingAggregate {
  public weightedScore: number;

  constructor(
    public readonly profile: RatingProfile,
    public dimension: RatingDimension,
    public lifecycle: RatingLifecycle,
    public version: RatingVersion,
    public config: RatingConfiguration
  ) {
    this.calculateWeightedScore();
  }

  private calculateWeightedScore() {
    RatingValidationService.validateDimension(this.dimension, this.config);
    const weights = this.config.activeWeight;
    this.weightedScore = 
      (this.dimension.communication * weights.communicationWeight) +
      (this.dimension.delivery * weights.deliveryWeight) +
      (this.dimension.productAccuracy * weights.productAccuracyWeight) +
      (this.dimension.support * weights.supportWeight);
  }

  updateDimension(newDimension: RatingDimension) {
    if (this.lifecycle.status === RatingStatus.ARCHIVED) {
      throw new RatingAlreadyArchived('Cannot update an archived rating.');
    }
    this.dimension = newDimension;
    this.calculateWeightedScore();
    this.version.increment();
  }

  archive() {
    this.lifecycle.archive();
    this.version.increment();
  }

  restore() {
    this.lifecycle.restore();
    this.version.increment();
  }
}\n