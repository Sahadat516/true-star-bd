import { InventoryId } from '../value-objects/InventoryId';

export class Inventory {
  constructor(
    public readonly id: InventoryId,
    public readonly productId: string,
    public quantity: number
  ) {}

  adjustQuantity(amount: number) {
    if (this.quantity + amount < 0) throw new Error('Insufficient inventory');
    this.quantity += amount;
  }
}