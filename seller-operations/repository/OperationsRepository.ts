import { OperationsAggregate } from '../domain/OperationsAggregate';

export interface OperationsRepository {
  findById(id: string): Promise<OperationsAggregate | null>;
  countBySellerId(sellerId: string): Promise<number>;
  save(aggregate: OperationsAggregate): Promise<void>;
}\n