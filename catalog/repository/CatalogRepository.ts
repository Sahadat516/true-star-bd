import { CatalogAggregate } from '../domain/CatalogAggregate';

export interface CatalogRepository {
  findById(id: string): Promise<CatalogAggregate | null>;
  countByReference(reference: string): Promise<number>;
  save(aggregate: CatalogAggregate): Promise<void>;
}\n