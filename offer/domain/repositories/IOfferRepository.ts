import { Offer } from '../models/Offer';
import { OfferId } from '../value-objects/OfferId';

export interface IOfferRepository {
  save(offer: Offer): Promise<void>;
  findById(id: OfferId): Promise<Offer | null>;
  findByProductId(productId: string): Promise<Offer[]>;
  findBySellerId(sellerId: string): Promise<Offer[]>;
}