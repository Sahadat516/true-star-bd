const fs = require('fs');
const path = require('path');

const dirs = [
  'order/domain/models',
  'order/domain/value-objects',
  'order/domain/events',
  'order/domain/repositories',
  'order/application/use-cases',
  'order/infrastructure/repositories',
  'order/interfaces/http/controllers',
  'order/interfaces/http/dtos',
  'tests/order/domain',
  'tests/order/application',
  'docs/order',
  
  'inventory/domain/models',
  'inventory/domain/value-objects',
  'inventory/domain/events',
  'inventory/domain/repositories',
  'inventory/application/use-cases',
  'inventory/infrastructure/repositories',
  'inventory/interfaces/http/controllers',
  'inventory/interfaces/http/dtos',
  'tests/inventory/domain',
  'tests/inventory/application',
  'docs/inventory'
];

dirs.forEach(dir => {
  fs.mkdirSync(path.join(__dirname, dir), { recursive: true });
});

const files = {
  // ORDER PLATFORM
  'order/domain/value-objects/OrderId.ts': `export class OrderId {
  constructor(public readonly value: string) {
    if (!value) throw new Error('OrderId cannot be empty');
  }
}`,
  'order/domain/models/Order.ts': `import { OrderId } from '../value-objects/OrderId';

export class Order {
  constructor(
    public readonly id: OrderId,
    public readonly customerId: string,
    public totalAmount: number,
    public status: 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'
  ) {}

  updateStatus(newStatus: 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED') {
    this.status = newStatus;
  }
}`,
  'order/domain/events/OrderCreatedEvent.ts': `export class OrderCreatedEvent {
  public readonly occurredOn: Date = new Date();
  constructor(public readonly orderId: string, public readonly customerId: string) {}
}`,
  'order/domain/repositories/IOrderRepository.ts': `import { Order } from '../models/Order';
import { OrderId } from '../value-objects/OrderId';

export interface IOrderRepository {
  save(order: Order): Promise<void>;
  findById(id: OrderId): Promise<Order | null>;
  findByCustomerId(customerId: string): Promise<Order[]>;
}`,
  'order/application/use-cases/CreateOrder.ts': `import { IOrderRepository } from '../../domain/repositories/IOrderRepository';
import { Order } from '../../domain/models/Order';
import { OrderId } from '../../domain/value-objects/OrderId';

export class CreateOrder {
  constructor(private readonly orderRepo: IOrderRepository) {}

  async execute(dto: any): Promise<void> {
    const id = new OrderId(dto.id);
    const order = new Order(id, dto.customerId, dto.totalAmount, 'PENDING');
    await this.orderRepo.save(order);
  }
}`,
  'docs/order/README.md': `# Order Platform Foundation
This module manages customer orders.
Bounded Context: Order`,
  'tests/order/domain/Order.test.ts': `import { Order } from '../../../order/domain/models/Order';
import { OrderId } from '../../../order/domain/value-objects/OrderId';

describe('Order Domain Model', () => {
  it('should update status correctly', () => {
    const order = new Order(new OrderId('1'), 'cust-1', 100, 'PENDING');
    order.updateStatus('CONFIRMED');
    expect(order.status).toBe('CONFIRMED');
  });
});`,

  // INVENTORY PLATFORM
  'inventory/domain/value-objects/InventoryId.ts': `export class InventoryId {
  constructor(public readonly value: string) {
    if (!value) throw new Error('InventoryId cannot be empty');
  }
}`,
  'inventory/domain/models/Inventory.ts': `import { InventoryId } from '../value-objects/InventoryId';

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
}`,
  'inventory/domain/events/InventoryAdjustedEvent.ts': `export class InventoryAdjustedEvent {
  public readonly occurredOn: Date = new Date();
  constructor(public readonly inventoryId: string, public readonly amount: number) {}
}`,
  'inventory/domain/repositories/IInventoryRepository.ts': `import { Inventory } from '../models/Inventory';
import { InventoryId } from '../value-objects/InventoryId';

export interface IInventoryRepository {
  save(inventory: Inventory): Promise<void>;
  findById(id: InventoryId): Promise<Inventory | null>;
  findByProductId(productId: string): Promise<Inventory | null>;
}`,
  'inventory/application/use-cases/AdjustInventory.ts': `import { IInventoryRepository } from '../../domain/repositories/IInventoryRepository';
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
}`,
  'docs/inventory/README.md': `# Inventory Platform Foundation
This module manages product inventory levels.
Bounded Context: Inventory`,
  'tests/inventory/domain/Inventory.test.ts': `import { Inventory } from '../../../inventory/domain/models/Inventory';
import { InventoryId } from '../../../inventory/domain/value-objects/InventoryId';

describe('Inventory Domain Model', () => {
  it('should adjust quantity correctly', () => {
    const inventory = new Inventory(new InventoryId('1'), 'prod-1', 100);
    inventory.adjustQuantity(-20);
    expect(inventory.quantity).toBe(80);
  });
});`
};

for (const [filepath, content] of Object.entries(files)) {
  fs.writeFileSync(path.join(__dirname, filepath), content);
}

console.log('Order and Inventory Platforms Foundation scaffolded successfully.');
