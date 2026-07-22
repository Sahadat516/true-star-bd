import { MediaCollection } from './MediaCollection';
import { PrimaryAssetConflict, DuplicateAssetReference, InvalidDisplayOrder, InvalidMediaReference } from './MediaErrors';

export class MediaPolicy {
  static validateCollection(collection: MediaCollection) {
    let primaryCount = 0;
    const seenAssets = new Set<string>();
    const seenOrders = new Set<number>();

    for (const ref of collection.references) {
      if (!ref.asset || !ref.asset.url) {
        throw new InvalidMediaReference("MediaReference must contain a valid MediaAsset.");
      }
      
      if (seenAssets.has(ref.asset.id.value)) {
        throw new DuplicateAssetReference(`Asset ${ref.asset.id.value} is referenced multiple times in collection ${collection.id.value}.`);
      }
      seenAssets.add(ref.asset.id.value);

      if (seenOrders.has(ref.displayOrder)) {
        throw new InvalidDisplayOrder(`Display order ${ref.displayOrder} is duplicated in collection ${collection.id.value}.`);
      }
      seenOrders.add(ref.displayOrder);

      if (ref.isPrimary) {
        primaryCount++;
      }
    }

    if (primaryCount > 1) {
      throw new PrimaryAssetConflict(`Collection ${collection.id.value} contains multiple primary assets.`);
    }
  }
}\n