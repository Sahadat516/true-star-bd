import { PrismaClient } from '@prisma/client';
import { OfferAggregate, OfferPrice, OfferStatus } from '../../domain/OfferAggregate';
import { OfferRepository } from '../../domain/ports/OfferRepository';

export class PrismaOfferRepository implements OfferRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async save(offer: OfferAggregate): Promise<void> {
    await this.prisma.offer.upsert({
      where: { id: offer.id },
      create: {
        id: offer.id,
        productId: offer.productId,
        sellerId: offer.sellerId,
        priceAmount: offer.price.amount,
        currency: offer.price.currency,
        status: offer.status as any,
        createdAt: offer.createdAt,
        updatedAt: offer.updatedAt,
      },
      update: {
        priceAmount: offer.price.amount,
        currency: offer.price.currency,
        status: offer.status as any,
        updatedAt: offer.updatedAt,
      },
    });
  }

  async findById(id: string): Promise<OfferAggregate | null> {
    const raw = await this.prisma.offer.findUnique({ where: { id } });
    if (!raw) return null;
    return this.mapToDomain(raw);
  }

  async findByProductId(productId: string): Promise<OfferAggregate[]> {
    const rawOffers = await this.prisma.offer.findMany({ where: { productId } });
    return rawOffers.map(this.mapToDomain);
  }

  async findBySellerId(sellerId: string): Promise<OfferAggregate[]> {
    const rawOffers = await this.prisma.offer.findMany({ where: { sellerId } });
    return rawOffers.map(this.mapToDomain);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.offer.delete({ where: { id } });
  }

  private mapToDomain(raw: any): OfferAggregate {
    const price = new OfferPrice(raw.priceAmount, raw.currency);
    const offer = OfferAggregate.create(raw.id, raw.productId, raw.sellerId, price);
    offer.status = raw.status;
    return offer;
  }
}
