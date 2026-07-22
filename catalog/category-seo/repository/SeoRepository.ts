import { CategorySeoAggregate } from '../domain/CategorySeoAggregate';

export interface SeoRepository {
  findById(id: string): Promise<CategorySeoAggregate | null>;
  findByCategoryId(categoryId: string): Promise<CategorySeoAggregate | null>;
  findByCanonicalUrl(url: string): Promise<CategorySeoAggregate | null>;
  save(aggregate: CategorySeoAggregate): Promise<void>;
}\n