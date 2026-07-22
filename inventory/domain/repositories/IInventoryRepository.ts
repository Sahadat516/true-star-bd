import { Inventory } from '../models/Inventory';
import { InventoryId } from '../value-objects/InventoryId';

export interface IInventoryRepository {
  save(inventory: Inventory): Promise<void>;
  findById(id: InventoryId): Promise<Inventory | null>;
  findByProductId(productId: string): Promise<Inventory | null>;
}