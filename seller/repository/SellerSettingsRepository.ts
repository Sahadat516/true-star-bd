import { SellerSettingsAggregate } from '../domain/settings/SellerSettingsAggregate';

export interface SellerSettingsRepository {
  create(aggregate: SellerSettingsAggregate): Promise<void>;
  update(aggregate: SellerSettingsAggregate): Promise<void>;
  findBySellerId(sellerId: string): Promise<SellerSettingsAggregate | null>;
}
