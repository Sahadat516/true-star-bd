import { MediaReferenceId, AssetId } from './ValueObjects';
import { MediaAsset } from './MediaAsset';

export class MediaReference {
  constructor(
    public readonly id: MediaReferenceId,
    public asset: MediaAsset,
    public displayOrder: number,
    public isPrimary: boolean = false
  ) {}
}\n