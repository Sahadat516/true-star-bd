export type OrderId = string;

export enum OrderStatus {
  CREATED = 'CREATED',
  PAYMENT_PENDING = 'PAYMENT_PENDING',
  PROCESSING = 'PROCESSING',
  FULFILLED = 'FULFILLED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED'
}

export class OrderAggregate {
  private constructor(
    public readonly id: OrderId,
    public readonly buyerId: string,
    public status: OrderStatus,
    public readonly totalAmount: number,
    public readonly createdAt: Date,
    public updatedAt: Date
  ) {}

  static create(id: OrderId, buyerId: string, totalAmount: number): OrderAggregate {
    return new OrderAggregate(
      id,
      buyerId,
      OrderStatus.CREATED,
      totalAmount,
      new Date(),
      new Date()
    );
  }

  markPaymentPending() {
    this.status = OrderStatus.PAYMENT_PENDING;
    this.updatedAt = new Date();
  }

  markProcessing() {
    this.status = OrderStatus.PROCESSING;
    this.updatedAt = new Date();
  }

  markFulfilled() {
    this.status = OrderStatus.FULFILLED;
    this.updatedAt = new Date();
  }
}
