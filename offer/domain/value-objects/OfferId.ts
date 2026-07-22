export class OfferId {
  constructor(public readonly value: string) {
    if (!value) throw new Error('OfferId cannot be empty');
  }
}