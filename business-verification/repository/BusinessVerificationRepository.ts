import { BusinessVerificationAggregate } from '../domain/BusinessVerificationAggregate';
import { BusinessId } from '../domain/ValueObjects';

export interface BusinessVerificationRepository {
  create(aggregate: BusinessVerificationAggregate): Promise<void>;
  update(aggregate: BusinessVerificationAggregate): Promise<void>;
  findById(id: BusinessId): Promise<BusinessVerificationAggregate | null>;
  findBySellerId(sellerId: string): Promise<BusinessVerificationAggregate | null>;
  exists(sellerId: string): Promise<boolean>;
}
