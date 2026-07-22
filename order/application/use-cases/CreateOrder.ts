import { IOrderRepository } from '../../domain/repositories/IOrderRepository';
import { Order } from '../../domain/models/Order';
import { OrderId } from '../../domain/value-objects/OrderId';

export class CreateOrder {
  constructor(private readonly orderRepo: IOrderRepository) {}

  async execute(dto: any): Promise<void> {
    const id = new OrderId(dto.id);
    const order = new Order(id, dto.customerId, dto.totalAmount, 'PENDING');
    await this.orderRepo.save(order);
  }
}