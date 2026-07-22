import { MediaAggregate } from '../domain/MediaAggregate';
import { MediaRepository } from '../repository/MediaRepository';
import { MediaCollection } from '../domain/MediaCollection';
import { MediaReference } from '../domain/MediaReference';
import { MediaLifecycle } from '../domain/MediaLifecycle';
import { MediaVersion } from '../domain/MediaVersion';
import { MediaId, CollectionId } from '../domain/ValueObjects';
import { MediaAlreadyExists } from '../domain/MediaErrors';
import { MediaPolicy } from '../domain/MediaPolicy';
import { MediaCreated, MediaUpdated, MediaArchived, MediaRestored, PrimaryMediaAssigned, MediaCollectionReordered } from '../domain/MediaEvents';

export class MediaApplication {
  constructor(private readonly repository: MediaRepository) {}

  async createMedia(
    productId: string, variantId: string | null, collections: MediaCollection[]
  ): Promise<MediaAggregate> {
    
    // Determine uniqueness key: Either Product Level OR Variant Level
    const existing = await this.repository.findByReference(productId, variantId);
    if (existing) throw new MediaAlreadyExists("Media profile already exists for this reference.");

    const aggregate = new MediaAggregate(
      new MediaId('med-' + Date.now()),
      productId,
      variantId,
      collections,
      new MediaLifecycle(),
      new MediaVersion()
    );

    await this.repository.save(aggregate);
    // emit MediaCreated
    return aggregate;
  }

  async updateMediaCollections(mediaId: string, collections: MediaCollection[]): Promise<void> {
    const aggregate = await this.repository.findById(mediaId);
    if (!aggregate) throw new Error("Media not found");

    aggregate.updateCollections(collections);
    await this.repository.save(aggregate);
    // emit MediaUpdated
  }

  async assignPrimaryMedia(mediaId: string, collectionId: string, assetId: string): Promise<void> {
    const aggregate = await this.repository.findById(mediaId);
    if (!aggregate) throw new Error("Media not found");

    const collection = aggregate.collections.find(c => c.id.value === collectionId);
    if (!collection) throw new Error("Collection not found");

    collection.references.forEach(ref => {
      ref.isPrimary = (ref.asset.id.value === assetId);
    });

    // Validate logic inside aggregate
    aggregate.updateCollections(aggregate.collections); 
    await this.repository.save(aggregate);
    // emit PrimaryMediaAssigned
  }

  async reorderMediaCollection(mediaId: string, collectionId: string, orderedAssetIds: string[]): Promise<void> {
    const aggregate = await this.repository.findById(mediaId);
    if (!aggregate) throw new Error("Media not found");

    const collection = aggregate.collections.find(c => c.id.value === collectionId);
    if (!collection) throw new Error("Collection not found");

    orderedAssetIds.forEach((assetId, index) => {
      const ref = collection.references.find(r => r.asset.id.value === assetId);
      if (ref) ref.displayOrder = index;
    });

    aggregate.updateCollections(aggregate.collections);
    await this.repository.save(aggregate);
    // emit MediaCollectionReordered
  }

  async archiveMedia(mediaId: string): Promise<void> {
    const aggregate = await this.repository.findById(mediaId);
    if (!aggregate) throw new Error("Media not found");

    aggregate.archive();
    await this.repository.save(aggregate);
    // emit MediaArchived
  }

  async getMedia(mediaId: string): Promise<MediaAggregate | null> {
    return await this.repository.findById(mediaId);
  }
}\n