import { CategoryPlatformAggregate } from '../domain/CategoryPlatformAggregate';

export interface CategoryPlatformRepository {
  findById(id: string): Promise<CategoryPlatformAggregate | null>;
  findByCategoryId(categoryId: string): Promise<CategoryPlatformAggregate | null>;
  save(aggregate: CategoryPlatformAggregate): Promise<void>;
}\n