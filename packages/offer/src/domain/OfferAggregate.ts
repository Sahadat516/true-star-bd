export type OfferId = string;
export type ProductId = string;
export type SellerId = string;

export enum OfferStatus {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  ARCHIVED = 'ARCHIVED'
}

export class OfferPrice {
  constructor(public amount: number, public currency: string) {
    if (amount < 0) throw new Error("Price cannot be negative");
  }
}

export class OfferAggregate {
  private constructor(
    public readonly id: OfferId,
    public readonly productId: ProductId,
    public readonly sellerId: SellerId,
    public price: OfferPrice,
    public status: OfferStatus,
    public readonly createdAt: Date,
    public updatedAt: Date
  ) {}

  static create(id: OfferId, productId: ProductId, sellerId: SellerId, price: OfferPrice): OfferAggregate {
    return new OfferAggregate(
      id,
      productId,
      sellerId,
      price,
      OfferStatus.DRAFT,
      new Date(),
      new Date()
    );
  }

  activate() {
    this.status = OfferStatus.ACTIVE;
    this.updatedAt = new Date();
  }

  // Future integration: Domain Events
}
