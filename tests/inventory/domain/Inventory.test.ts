import { Inventory } from '../../../inventory/domain/models/Inventory';
import { InventoryId } from '../../../inventory/domain/value-objects/InventoryId';

describe('Inventory Domain Model', () => {
  it('should adjust quantity correctly', () => {
    const inventory = new Inventory(new InventoryId('1'), 'prod-1', 100);
    inventory.adjustQuantity(-20);
    expect(inventory.quantity).toBe(80);
  });
});