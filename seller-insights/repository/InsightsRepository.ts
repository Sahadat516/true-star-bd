import { InsightsAggregate } from '../domain/InsightsAggregate';

export interface InsightsRepository {
  findById(id: string): Promise<InsightsAggregate | null>;
  countBySellerId(sellerId: string): Promise<number>;
  save(aggregate: InsightsAggregate): Promise<void>;
}\n