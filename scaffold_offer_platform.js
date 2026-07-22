const fs = require('fs');
const path = require('path');

const dirs = [
  'offer/domain/models',
  'offer/domain/value-objects',
  'offer/domain/events',
  'offer/domain/repositories',
  'offer/application/use-cases',
  'offer/infrastructure/repositories',
  'offer/interfaces/http/controllers',
  'offer/interfaces/http/dtos',
  'tests/offer/domain',
  'tests/offer/application',
  'docs/offer'
];

dirs.forEach(dir => {
  fs.mkdirSync(path.join(__dirname, dir), { recursive: true });
});

const files = {
  'offer/domain/value-objects/OfferId.ts': `export class OfferId {
  constructor(public readonly value: string) {
    if (!value) throw new Error('OfferId cannot be empty');
  }
}`,
  'offer/domain/value-objects/Price.ts': `export class Price {
  constructor(public readonly amount: number, public readonly currency: string) {
    if (amount < 0) throw new Error('Price cannot be negative');
    if (!currency) throw new Error('Currency is required');
  }
}`,
  'offer/domain/models/Offer.ts': `import { OfferId } from '../value-objects/OfferId';
import { Price } from '../value-objects/Price';

export class Offer {
  constructor(
    public readonly id: OfferId,
    public readonly productId: string,
    public readonly sellerId: string,
    public price: Price,
    public stockQuantity: number,
    public status: 'ACTIVE' | 'INACTIVE' | 'OUT_OF_STOCK'
  ) {}

  updatePrice(newPrice: Price) {
    this.price = newPrice;
  }

  updateStock(quantity: number) {
    if (quantity < 0) throw new Error('Stock cannot be negative');
    this.stockQuantity = quantity;
    if (this.stockQuantity === 0) {
      this.status = 'OUT_OF_STOCK';
    } else if (this.status === 'OUT_OF_STOCK') {
      this.status = 'ACTIVE';
    }
  }
}`,
  'offer/domain/events/OfferCreatedEvent.ts': `export class OfferCreatedEvent {
  public readonly occurredOn: Date = new Date();
  constructor(public readonly offerId: string, public readonly sellerId: string) {}
}`,
  'offer/domain/repositories/IOfferRepository.ts': `import { Offer } from '../models/Offer';
import { OfferId } from '../value-objects/OfferId';

export interface IOfferRepository {
  save(offer: Offer): Promise<void>;
  findById(id: OfferId): Promise<Offer | null>;
  findByProductId(productId: string): Promise<Offer[]>;
  findBySellerId(sellerId: string): Promise<Offer[]>;
}`,
  'offer/application/use-cases/CreateOffer.ts': `import { IOfferRepository } from '../../domain/repositories/IOfferRepository';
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
}`,
  'docs/offer/README.md': `# Offer Platform Foundation
This module manages seller offers, pricing, and inventory mapping for catalog products.
Bounded Context: Offer
Dependencies: Product Platform, Seller Platform`,
  'tests/offer/domain/Offer.test.ts': `import { Offer } from '../../../offer/domain/models/Offer';
import { OfferId } from '../../../offer/domain/value-objects/OfferId';
import { Price } from '../../../offer/domain/value-objects/Price';

describe('Offer Domain Model', () => {
  it('should update price correctly', () => {
    const offer = new Offer(new OfferId('1'), 'prod-1', 'seller-1', new Price(100, 'USD'), 10, 'ACTIVE');
    offer.updatePrice(new Price(150, 'USD'));
    expect(offer.price.amount).toBe(150);
  });
});`
};

for (const [filepath, content] of Object.entries(files)) {
  fs.writeFileSync(path.join(__dirname, filepath), content);
}

console.log('MASTER PROMPT 06 - PHASE 1 - Sprint 06.1.1 - Offer Platform Foundation scaffolded successfully.');
