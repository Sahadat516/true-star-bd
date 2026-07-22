export class InventoryId {
  constructor(public readonly value: string) {
    if (!value) throw new Error('InventoryId cannot be empty');
  }
}