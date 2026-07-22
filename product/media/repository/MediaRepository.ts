import { MediaAggregate } from '../domain/MediaAggregate';

export interface MediaRepository {
  findById(id: string): Promise<MediaAggregate | null>;
  findByReference(productId: string, variantId: string | null): Promise<MediaAggregate | null>;
  save(aggregate: MediaAggregate): Promise<void>;
}\n