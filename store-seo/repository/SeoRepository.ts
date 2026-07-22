import { SeoAggregate } from '../domain/SeoAggregate';
import { CanonicalReference } from '../domain/ValueObjects';

export interface SeoRepository {
  save(seo: SeoAggregate): Promise<void>;
  findById(id: string): Promise<SeoAggregate | null>;
  findByStoreId(storeId: string): Promise<SeoAggregate | null>;
  findByCanonical(canonical: CanonicalReference): Promise<SeoAggregate | null>;
}
