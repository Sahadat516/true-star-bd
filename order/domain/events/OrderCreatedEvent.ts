export class OrderCreatedEvent {
  public readonly occurredOn: Date = new Date();
  constructor(public readonly orderId: string, public readonly customerId: string) {}
}