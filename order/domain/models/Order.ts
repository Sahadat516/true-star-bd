import { OrderId } from '../value-objects/OrderId';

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
}