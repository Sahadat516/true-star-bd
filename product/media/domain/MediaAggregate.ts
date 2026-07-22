import { MediaId } from './ValueObjects';
import { MediaCollection } from './MediaCollection';
import { MediaLifecycle } from './MediaLifecycle';
import { MediaVersion } from './MediaVersion';
import { MediaValidationService } from './MediaValidationService';

export class MediaAggregate {
  public futureImageVariants: Record<string, any> = {};
  public futureVideoAssets: Record<string, any> = {};
  public future3DModels: Record<string, any> = {};
  public futureAITags: Record<string, any> = {};
  public futureOCRMetadata: Record<string, any> = {};

  constructor(
    public readonly id: MediaId,
    public readonly productId: string,
    public readonly variantId: string | null = null,
    public collections: MediaCollection[],
    public lifecycle: MediaLifecycle,
    public version: MediaVersion,
    public isDeleted: boolean = false
  ) {
    MediaValidationService.validate(this.productId, this.collections);
  }

  updateCollections(newCollections: MediaCollection[]) {
    MediaValidationService.validate(this.productId, newCollections);
    this.collections = newCollections;
    this.version.increment();
  }

  publish() {
    this.lifecycle.publish();
    this.version.increment();
  }

  archive() {
    this.lifecycle.archive();
    this.isDeleted = true;
    this.version.increment();
  }

  restore() {
    this.lifecycle.restore();
    this.isDeleted = false;
    this.version.increment();
  }
}\n