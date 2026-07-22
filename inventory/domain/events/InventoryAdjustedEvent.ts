export class InventoryAdjustedEvent {
  public readonly occurredOn: Date = new Date();
  constructor(public readonly inventoryId: string, public readonly amount: number) {}
}