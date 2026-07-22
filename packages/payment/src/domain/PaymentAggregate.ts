export type PaymentId = string;
export type OrderId = string;

export enum PaymentStatus {
  PENDING = 'PENDING',
  AUTHORIZED = 'AUTHORIZED',
  CAPTURED = 'CAPTURED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED'
}

export class Money {
  constructor(public readonly amount: number, public readonly currency: string) {
    if (amount < 0) throw new Error("Money amount cannot be negative");
  }
}

export class PaymentAggregate {
  private constructor(
    public readonly id: PaymentId,
    public readonly orderId: OrderId,
    public readonly totalAmount: Money,
    public status: PaymentStatus,
    public readonly createdAt: Date,
    public updatedAt: Date
  ) {}

  static initiate(id: PaymentId, orderId: OrderId, totalAmount: Money): PaymentAggregate {
    return new PaymentAggregate(
      id,
      orderId,
      totalAmount,
      PaymentStatus.PENDING,
      new Date(),
      new Date()
    );
  }

  capture() {
    if (this.status !== PaymentStatus.PENDING && this.status !== PaymentStatus.AUTHORIZED) {
      throw new Error("Cannot capture a payment that is not pending or authorized");
    }
    this.status = PaymentStatus.CAPTURED;
    this.updatedAt = new Date();
  }

  fail() {
    this.status = PaymentStatus.FAILED;
    this.updatedAt = new Date();
  }
}
