import { IOfferRepository } from '../../domain/repositories/IOfferRepository';
import { Offer } from '../../domain/models/Offer';
import { OfferId } from '../../domain/value-objects/OfferId';
import { Price } from '../../domain/value-objects/Price';

export class CreateOffer {
  constructor(private readonly offerRepo: IOfferRepository) {}

  async execute(dto: any): Promise<void> {
    const id = new OfferId(dto.id);
    const price = new Price(dto.priceAmount, dto.currency);
    const offer = new Offer(id, dto.productId, dto.sellerId, price, dto.stockQuantity, 'ACTIVE');
    await this.offerRepo.save(offer);
  }
}