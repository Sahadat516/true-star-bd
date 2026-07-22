import { Order } from '../models/Order';
import { OrderId } from '../value-objects/OrderId';

export interface IOrderRepository {
  save(order: Order): Promise<void>;
  findById(id: OrderId): Promise<Order | null>;
  findByCustomerId(customerId: string): Promise<Order[]>;
}