import { SellerLifecycleEngine, SellerLifecycleValidator, SellerTransitionPolicy } from '../../seller/domain/SellerLifecycleEngine';
import { SellerStatusCode } from '../../seller/domain/ValueObjects';
import { InvalidSellerTransition, SellerAlreadyActive } from '../../seller/domain/SellerErrors';
import { SellerAggregate } from '../../seller/domain/SellerAggregate';

describe('Seller Lifecycle Engine', () => {
  const engine = new SellerLifecycleEngine(new SellerLifecycleValidator(new SellerTransitionPolicy()));

  it('allows valid transitions', () => {
    expect(() => engine.calculateTransition(SellerStatusCode.Draft, SellerStatusCode.PendingVerification)).not.toThrow();
    expect(() => engine.calculateTransition(SellerStatusCode.Active, SellerStatusCode.Suspended)).not.toThrow();
    expect(() => engine.calculateTransition(SellerStatusCode.Suspended, SellerStatusCode.Active)).not.toThrow();
  });

  it('rejects invalid transitions', () => {
    expect(() => engine.calculateTransition(SellerStatusCode.Draft, SellerStatusCode.Active))
      .toThrow(InvalidSellerTransition);
  });

  it('rejects transitioning to the exact same state (duplicate)', () => {
    expect(() => engine.calculateTransition(SellerStatusCode.Active, SellerStatusCode.Active))
      .toThrow(SellerAlreadyActive);
  });
});

describe('Seller Aggregate Integration (Version & History)', () => {
  it('increments version and persists transition history correctly', () => {
    const seller = SellerAggregate.create('1', 'u1', 'slug', 'name', 'Individual' as any);
    expect(seller.version).toBe(1);
    
    // Valid transition (Draft -> Closed)
    seller.transitionState(SellerStatusCode.Closed, 'admin_actor', 'Violated terms', 'corr_999', 'hist_123');
    
    expect(seller.version).toBe(2);
    expect(seller.status).toBe(SellerStatusCode.Closed);
    expect(seller.transitionHistory.length).toBe(1);
    
    const history = seller.transitionHistory[0];
    expect(history.fromState).toBe(SellerStatusCode.Draft);
    expect(history.toState).toBe(SellerStatusCode.Closed);
    expect(history.actor).toBe('admin_actor');
    expect(history.reason).toBe('Violated terms');
    expect(history.correlationId).toBe('corr_999');
  });

  it('emits lifecycle change events', () => {
    const seller = SellerAggregate.create('1', 'u1', 'slug', 'name', 'Individual' as any);
    seller.clearEvents();
    
    seller.transitionState(SellerStatusCode.Closed, 'admin_actor', 'Reason', 'corr_999', 'hist_123');
    const events = seller.domainEvents;
    
    expect(events.some(e => e.eventName === 'SellerLifecycleChanged')).toBeTruthy();
    expect(events.some(e => e.eventName === 'SellerClosed')).toBeTruthy();
  });
});
