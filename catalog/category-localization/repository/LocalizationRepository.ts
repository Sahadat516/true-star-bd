import { CategoryLocalizationAggregate } from '../domain/CategoryLocalizationAggregate';

export interface LocalizationRepository {
  findById(id: string): Promise<CategoryLocalizationAggregate | null>;
  findByCategoryId(categoryId: string): Promise<CategoryLocalizationAggregate | null>;
  save(aggregate: CategoryLocalizationAggregate): Promise<void>;
}\n