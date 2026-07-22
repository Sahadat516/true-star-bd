import { OfferId } from '../value-objects/OfferId';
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
}