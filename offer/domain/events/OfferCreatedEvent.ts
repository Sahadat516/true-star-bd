export class OfferCreatedEvent {
  public readonly occurredOn: Date = new Date();
  constructor(public readonly offerId: string, public readonly sellerId: string) {}
}