import { ThemeAggregate } from '../domain/ThemeAggregate';

export interface ThemeRepository {
  save(theme: ThemeAggregate): Promise<void>;
  findById(id: string): Promise<ThemeAggregate | null>;
  findActiveThemeByStoreId(storeId: string): Promise<ThemeAggregate | null>;
}
