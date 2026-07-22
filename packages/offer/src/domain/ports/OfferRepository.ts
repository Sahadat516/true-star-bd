import { OfferAggregate, OfferId } from '../OfferAggregate';

export interface OfferRepository {
  save(offer: OfferAggregate): Promise<void>;
  findById(id: OfferId): Promise<OfferAggregate | null>;
  findByProductId(productId: string): Promise<OfferAggregate[]>;
  findBySellerId(sellerId: string): Promise<OfferAggregate[]>;
  delete(id: OfferId): Promise<void>;
}
