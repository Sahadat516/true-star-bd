import { CollectionId } from './ValueObjects';
import { MediaReference } from './MediaReference';

export class MediaCollection {
  constructor(
    public readonly id: CollectionId,
    public name: string,
    public references: MediaReference[] = []
  ) {}
}\n