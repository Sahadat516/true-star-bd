import { SellerAggregate } from '../../seller/domain/SellerAggregate';
import { SellerOperationalStatus, SellerVisibility, SellerStatusCode } from '../../seller/domain/ValueObjects';
import { StatusConflict, VisibilityPolicyViolation } from '../../seller/domain/SellerErrors';
import { SellerAvailabilityService } from '../../seller/domain/SellerStatus';

describe('Seller Status Management', () => {
  it('allows valid status updates and records history immutably', () => {
    const seller = SellerAggregate.create('1', 'u1', 'slug', 'name', 'Individual' as any);
    
    // Status update
    seller.updateOperationalStatus(SellerOperationalStatus.Online, 'admin', 'Ready', 'corr1', 'hist2');
    
    expect(seller.operationalStatus).toBe(SellerOperationalStatus.Online);
    expect(seller.statusHistory.length).toBe(1);
    expect(seller.statusHistory[0].newValue).toBe(SellerOperationalStatus.Online);
    expect(seller.statusHistory[0].actor).toBe('admin');
  });

  it('rejects operational status update if lifecycle conflicts (e.g. suspended seller trying to go online)', () => {
    const seller = SellerAggregate.create('1', 'u1', 'slug', 'name', 'Individual' as any);
    // Transition lifecycle to suspended
    seller.transitionState(SellerStatusCode.Suspended, 'actor', 'reason', 'corr', 'hist1');
    
    expect(() => seller.updateOperationalStatus(SellerOperationalStatus.Online, 'admin', 'Ready', 'corr1', 'hist2'))
      .toThrow(StatusConflict);
  });

  it('rejects visibility change if manual administrative override flag is set', () => {
    const seller = SellerAggregate.create('1', 'u1', 'slug', 'name', 'Individual' as any);
    seller.transitionState(SellerStatusCode.Active, 'actor', 'reason', 'corr', 'hist1');
    
    seller.applyFlag('MANUAL_HIDDEN_OVERRIDE', 'admin', 'fraud risk', 'corr2', 'hist3');
    
    expect(() => seller.updateVisibility(SellerVisibility.Visible, 'admin', 'restore', 'corr3', 'hist4'))
      .toThrow(VisibilityPolicyViolation);
  });

  it('resolves final availability boolean correctly based on lifecycle, status, and visibility', () => {
    const svc = new SellerAvailabilityService();
    
    // Perfect state
    expect(svc.resolveAvailability(SellerOperationalStatus.Online, SellerVisibility.Visible, SellerStatusCode.Active)).toBe(true);
    
    // Offlines
    expect(svc.resolveAvailability(SellerOperationalStatus.Offline, SellerVisibility.Visible, SellerStatusCode.Active)).toBe(false);
    expect(svc.resolveAvailability(SellerOperationalStatus.Maintenance, SellerVisibility.Visible, SellerStatusCode.Active)).toBe(false);
    
    // Hidden
    expect(svc.resolveAvailability(SellerOperationalStatus.Online, SellerVisibility.Hidden, SellerStatusCode.Active)).toBe(false);
    
    // Bad Lifecycle
    expect(svc.resolveAvailability(SellerOperationalStatus.Online, SellerVisibility.Visible, SellerStatusCode.Suspended)).toBe(false);
  });
});
