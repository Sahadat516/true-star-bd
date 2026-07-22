import { AnalyticsAggregate } from '../domain/AnalyticsAggregate';

export interface AnalyticsRepository {
  findById(id: string): Promise<AnalyticsAggregate | null>;
  findBySellerId(sellerId: string): Promise<AnalyticsAggregate | null>;
  save(aggregate: AnalyticsAggregate): Promise<void>;
}\n