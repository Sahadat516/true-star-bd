import { SellerPreferenceAggregate } from '../domain/preferences/SellerPreferenceAggregate';

export interface SellerPreferenceRepository {
  create(aggregate: SellerPreferenceAggregate): Promise<void>;
  update(aggregate: SellerPreferenceAggregate): Promise<void>;
  findBySellerId(sellerId: string): Promise<SellerPreferenceAggregate | null>;
}
