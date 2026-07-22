import { CategoryAggregate } from '../domain/CategoryAggregate';

export interface CategoryRepository {
  findById(id: string): Promise<CategoryAggregate | null>;
  countByPath(path: string): Promise<number>;
  countBySlugAndParent(slug: string, parentId: string | null): Promise<number>;
  findAll(): Promise<CategoryAggregate[]>;
  save(aggregate: CategoryAggregate): Promise<void>;
}\n