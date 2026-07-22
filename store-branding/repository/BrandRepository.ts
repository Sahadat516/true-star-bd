import { StoreBrandAggregate } from '../domain/StoreBrandAggregate';

export interface BrandRepository {
  save(brand: StoreBrandAggregate): Promise<void>;
  findById(id: string): Promise<StoreBrandAggregate | null>;
  findByStoreId(storeId: string): Promise<StoreBrandAggregate | null>;
}
