import { StoreAggregate } from '../domain/StoreAggregate';
import { StoreSlug } from '../domain/ValueObjects';

export interface StoreRepository {
  save(store: StoreAggregate): Promise<void>;
  findById(id: string): Promise<StoreAggregate | null>;
  findBySlug(slug: StoreSlug): Promise<StoreAggregate | null>;
  countActiveStoresBySeller(sellerId: string): Promise<number>;
}
