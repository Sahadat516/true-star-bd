import { SellerLifecycle } from '../../seller/domain/SellerLifecycle';
import { SellerStatusCode } from '../../seller/domain/ValueObjects';
import { SellerAggregate } from '../../seller/domain/SellerAggregate';

describe('SellerLifecycle', () => {
  it('should allow valid transitions', () => {
    expect(SellerLifecycle.canTransition(SellerStatusCode.Draft, SellerStatusCode.PendingActivation)).toBe(true);
    expect(SellerLifecycle.canTransition(SellerStatusCode.PendingActivation, SellerStatusCode.Active)).toBe(true);
    expect(SellerLifecycle.canTransition(SellerStatusCode.Active, SellerStatusCode.Suspended)).toBe(true);
  });

  it('should reject invalid transitions', () => {
    expect(SellerLifecycle.canTransition(SellerStatusCode.Draft, SellerStatusCode.Active)).toBe(false);
    expect(SellerLifecycle.canTransition(SellerStatusCode.Archived, SellerStatusCode.Active)).toBe(false);
  });
});

describe('SellerAggregate', () => {
  it('should enforce state transitions on methods', () => {
    const seller = SellerAggregate.create('1', 'u1', 'test-slug', 'Test Store', 'Individual' as any);
    
    // Draft -> Active is forbidden
    expect(() => seller.activate()).toThrowError(/Invalid state transition/);

    // Bypass for test
    seller.status = SellerStatusCode.PendingActivation;
    seller.activate(); // Should succeed
    expect(seller.status).toBe(SellerStatusCode.Active);
    
    expect(seller.domainEvents.length).toBe(2); // Created, Activated
  });
});
