import { VerificationAggregate } from '../domain/VerificationAggregate';
import { VerificationId } from '../domain/ValueObjects';

export interface VerificationRepository {
  create(aggregate: VerificationAggregate): Promise<void>;
  update(aggregate: VerificationAggregate): Promise<void>;
  findById(id: VerificationId): Promise<VerificationAggregate | null>;
  findBySellerId(sellerId: string): Promise<VerificationAggregate | null>;
  exists(sellerId: string): Promise<boolean>;
  archive(id: VerificationId): Promise<void>;
  restore(id: VerificationId): Promise<void>;
}
