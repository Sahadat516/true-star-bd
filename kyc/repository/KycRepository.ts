import { IndividualKycAggregate } from '../domain/IndividualKycAggregate';
import { KycId } from '../domain/ValueObjects';

export interface KycRepository {
  create(aggregate: IndividualKycAggregate): Promise<void>;
  update(aggregate: IndividualKycAggregate): Promise<void>;
  findById(id: KycId): Promise<IndividualKycAggregate | null>;
  findBySellerId(sellerId: string): Promise<IndividualKycAggregate | null>;
  exists(sellerId: string): Promise<boolean>;
}
