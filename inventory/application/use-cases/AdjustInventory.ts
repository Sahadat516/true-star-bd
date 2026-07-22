import { IInventoryRepository } from '../../domain/repositories/IInventoryRepository';
import { InventoryId } from '../../domain/value-objects/InventoryId';

export class AdjustInventory {
  constructor(private readonly inventoryRepo: IInventoryRepository) {}

  async execute(dto: any): Promise<void> {
    const id = new InventoryId(dto.id);
    const inventory = await this.inventoryRepo.findById(id);
    if (!inventory) throw new Error('Inventory not found');
    inventory.adjustQuantity(dto.amount);
    await this.inventoryRepo.save(inventory);
  }
}