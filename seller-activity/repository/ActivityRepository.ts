import { ActivityAggregate } from '../domain/ActivityAggregate';

export interface ActivityRepository {
  findBySellerId(sellerId: string): Promise<ActivityAggregate | null>;
  save(aggregate: ActivityAggregate): Promise<void>;
}\n