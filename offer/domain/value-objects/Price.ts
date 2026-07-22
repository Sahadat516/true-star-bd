export class Price {
  constructor(public readonly amount: number, public readonly currency: string) {
    if (amount < 0) throw new Error('Price cannot be negative');
    if (!currency) throw new Error('Currency is required');
  }
}