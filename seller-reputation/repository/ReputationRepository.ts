import { ReputationAggregate } from '../domain/ReputationAggregate';

export interface ReputationRepository {
  findById(id: string): Promise<ReputationAggregate | null>;
  findBySellerId(sellerId: string): Promise<ReputationAggregate | null>;
  countBySellerId(sellerId: string): Promise<number>;
  save(aggregate: ReputationAggregate): Promise<void>;
  softDelete(id: string): Promise<void>;
}\n