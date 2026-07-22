import { Offer } from '../../../offer/domain/models/Offer';
import { OfferId } from '../../../offer/domain/value-objects/OfferId';
import { Price } from '../../../offer/domain/value-objects/Price';

describe('Offer Domain Model', () => {
  it('should update price correctly', () => {
    const offer = new Offer(new OfferId('1'), 'prod-1', 'seller-1', new Price(100, 'USD'), 10, 'ACTIVE');
    offer.updatePrice(new Price(150, 'USD'));
    expect(offer.price.amount).toBe(150);
  });
});