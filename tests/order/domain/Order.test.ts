import { Order } from '../../../order/domain/models/Order';
import { OrderId } from '../../../order/domain/value-objects/OrderId';

describe('Order Domain Model', () => {
  it('should update status correctly', () => {
    const order = new Order(new OrderId('1'), 'cust-1', 100, 'PENDING');
    order.updateStatus('CONFIRMED');
    expect(order.status).toBe('CONFIRMED');
  });
});