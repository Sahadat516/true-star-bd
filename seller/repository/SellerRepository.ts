import { SellerAggregate } from '../domain/SellerAggregate';

export interface SellerRepository {
  create(seller: SellerAggregate): Promise<void>;
  update(seller: SellerAggregate): Promise<void>;
  findById(id: string): Promise<SellerAggregate | null>;
  findByUserId(userId: string): Promise<SellerAggregate | null>;
  exists(slug: string): Promise<boolean>;
  archive(id: string): Promise<void>;
  restore(id: string): Promise<void>;
}
