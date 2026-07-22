import { RatingAggregate } from '../domain/RatingAggregate';

export interface RatingRepository {
  findById(id: string): Promise<RatingAggregate | null>;
  findByTransactionId(transactionId: string): Promise<RatingAggregate | null>;
  countByTransactionId(transactionId: string): Promise<number>;
  save(aggregate: RatingAggregate): Promise<void>;
  softDelete(id: string): Promise<void>;
}\n