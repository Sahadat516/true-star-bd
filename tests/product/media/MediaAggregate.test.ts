import { MediaAggregate } from '../../product/media/domain/MediaAggregate';
import { MediaCollection } from '../../product/media/domain/MediaCollection';
import { MediaReference } from '../../product/media/domain/MediaReference';
import { MediaAsset } from '../../product/media/domain/MediaAsset';
import { MediaMetadata } from '../../product/media/domain/MediaMetadata';
import { MediaLifecycle } from '../../product/media/domain/MediaLifecycle';
import { MediaVersion } from '../../product/media/domain/MediaVersion';
import { MediaId, CollectionId, MediaReferenceId, AssetId, MediaType, Checksum, MimeType } from '../../product/media/domain/ValueObjects';
import { PrimaryAssetConflict, DuplicateAssetReference, InvalidDisplayOrder, MediaValidationFailed } from '../../product/media/domain/MediaErrors';

describe('MediaAggregate', () => {
  it('should enforce only one primary asset per collection', () => {
    const meta = new MediaMetadata();
    const asset1 = new MediaAsset(new AssetId('a1'), 'http://img1', MediaType.IMAGE, new MimeType('image/png'), new Checksum('123'), meta);
    const asset2 = new MediaAsset(new AssetId('a2'), 'http://img2', MediaType.IMAGE, new MimeType('image/png'), new Checksum('124'), meta);
    
    const ref1 = new MediaReference(new MediaReferenceId('r1'), asset1, 0, true);
    const ref2 = new MediaReference(new MediaReferenceId('r2'), asset2, 1, true); // Both Primary!

    const collection = new MediaCollection(new CollectionId('c1'), 'main', [ref1, ref2]);

    expect(() => {
      new MediaAggregate(new MediaId('m1'), 'prod1', null, [collection], new MediaLifecycle(), new MediaVersion());
    }).toThrow(PrimaryAssetConflict);
  });

  it('should detect duplicate asset references in the same collection', () => {
    const meta = new MediaMetadata();
    const asset1 = new MediaAsset(new AssetId('a1'), 'http://img1', MediaType.IMAGE, new MimeType('image/png'), new Checksum('123'), meta);
    
    const ref1 = new MediaReference(new MediaReferenceId('r1'), asset1, 0, true);
    const ref2 = new MediaReference(new MediaReferenceId('r2'), asset1, 1, false); // Duplicated asset1

    const collection = new MediaCollection(new CollectionId('c1'), 'main', [ref1, ref2]);

    expect(() => {
      new MediaAggregate(new MediaId('m1'), 'prod1', null, [collection], new MediaLifecycle(), new MediaVersion());
    }).toThrow(DuplicateAssetReference);
  });

  it('should detect duplicate display orders in the same collection', () => {
    const meta = new MediaMetadata();
    const asset1 = new MediaAsset(new AssetId('a1'), 'http://img1', MediaType.IMAGE, new MimeType('image/png'), new Checksum('123'), meta);
    const asset2 = new MediaAsset(new AssetId('a2'), 'http://img2', MediaType.IMAGE, new MimeType('image/png'), new Checksum('124'), meta);
    
    const ref1 = new MediaReference(new MediaReferenceId('r1'), asset1, 1, true);
    const ref2 = new MediaReference(new MediaReferenceId('r2'), asset2, 1, false); // Both order 1

    const collection = new MediaCollection(new CollectionId('c1'), 'main', [ref1, ref2]);

    expect(() => {
      new MediaAggregate(new MediaId('m1'), 'prod1', null, [collection], new MediaLifecycle(), new MediaVersion());
    }).toThrow(InvalidDisplayOrder);
  });
});\n