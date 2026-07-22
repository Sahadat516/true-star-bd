import { TaxonomyAggregate } from '../domain/TaxonomyAggregate';

export interface TaxonomyRepository {
  findById(id: string): Promise<TaxonomyAggregate | null>;
  findByCategoryId(categoryId: string): Promise<TaxonomyAggregate | null>;
  save(aggregate: TaxonomyAggregate): Promise<void>;
}\n