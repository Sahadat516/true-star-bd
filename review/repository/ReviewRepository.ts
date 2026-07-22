import { ReviewAggregate } from '../domain/ReviewAggregate';

export interface ReviewRepository {
  findById(id: string): Promise<ReviewAggregate | null>;
  findByOrderId(orderId: string): Promise<ReviewAggregate | null>;
  countByOrderId(orderId: string): Promise<number>;
  save(aggregate: ReviewAggregate): Promise<void>;
  softDelete(id: string): Promise<void>;
}\n