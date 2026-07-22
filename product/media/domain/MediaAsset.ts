import { AssetId, MediaType, Checksum, MimeType } from './ValueObjects';
import { MediaMetadata } from './MediaMetadata';

export class MediaAsset {
  constructor(
    public readonly id: AssetId,
    public readonly url: string,
    public type: MediaType,
    public mimeType: MimeType,
    public checksum: Checksum,
    public metadata: MediaMetadata
  ) {}
}\n