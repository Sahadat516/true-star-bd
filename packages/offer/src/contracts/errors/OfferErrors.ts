export class OfferError extends Error {
  constructor(public code: string, message: string) {
    super(message);
    this.name = 'OfferError';
  }
}

export class OfferNotFoundError extends OfferError {
  constructor(id: string) {
    super('OFFER_NOT_FOUND', `Offer with ID ${id} not found.`);
  }
}

export class InvalidOfferPriceError extends OfferError {
  constructor() {
    super('INVALID_OFFER_PRICE', 'Offer price cannot be negative or zero.');
  }
}

export class DuplicateOfferError extends OfferError {
  constructor(productId: string, sellerId: string) {
    super('DUPLICATE_OFFER', `Seller ${sellerId} already has an active offer for Product ${productId}.`);
  }
}
