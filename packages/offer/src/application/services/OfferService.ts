import { OfferAggregate, OfferPrice } from '../../domain/OfferAggregate';
import { OfferRepository } from '../../domain/ports/OfferRepository';
import { CreateOfferRequestDTO, OfferResponseDTO } from '../../contracts/dtos/OfferDTO';
import { DuplicateOfferError, InvalidOfferPriceError } from '../../contracts/errors/OfferErrors';
import { crypto } from 'crypto';

export class OfferService {
  constructor(private readonly offerRepository: OfferRepository) {}

  /**
   * Use Case: Seller creates a new offer for a product
   */
  async createOffer(dto: CreateOfferRequestDTO): Promise<OfferResponseDTO> {
    if (dto.priceAmount <= 0) {
      throw new InvalidOfferPriceError();
    }

    // Business Rule: Check if seller already has an offer for this product
    const existingOffers = await this.offerRepository.findBySellerId(dto.sellerId);
    const hasDuplicate = existingOffers.some(o => o.productId === dto.productId && o.status !== 'ARCHIVED');
    
    if (hasDuplicate) {
      throw new DuplicateOfferError(dto.productId, dto.sellerId);
    }

    const offerId = crypto.randomUUID();
    const price = new OfferPrice(dto.priceAmount, dto.currency);
    
    const offer = OfferAggregate.create(offerId, dto.productId, dto.sellerId, price);

    // Persist via Repository Port
    await this.offerRepository.save(offer);

    // Return DTO Contract
    return {
      id: offer.id,
      productId: offer.productId,
      sellerId: offer.sellerId,
      price: {
        amount: offer.price.amount,
        currency: offer.price.currency,
      },
      status: offer.status,
      createdAt: offer.createdAt.toISOString()
    };
  }
}
