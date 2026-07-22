import { DashboardAggregate } from '../domain/DashboardAggregate';

export interface DashboardRepository {
  findById(id: string): Promise<DashboardAggregate | null>;
  countBySellerId(sellerId: string): Promise<number>;
  save(aggregate: DashboardAggregate): Promise<void>;
}\n