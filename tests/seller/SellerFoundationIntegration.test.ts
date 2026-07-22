import { RegisterSeller } from '../../seller/application/SellerApplication';
import { CreatePreferences } from '../../seller/application/SellerPreferenceApplication';
import { CreateSettings } from '../../seller/application/SellerSettingsApplication';
import { SellerStatusCode, SellerOperationalStatus, SellerVisibility } from '../../seller/domain/ValueObjects';
import { SellerAvailabilityService } from '../../seller/domain/SellerStatus';

// Mock Repositories
const mockSellerRepo = { findByUserId: jest.fn(), create: jest.fn(), findById: jest.fn(), update: jest.fn() };
const mockPrefsRepo = { create: jest.fn(), findBySellerId: jest.fn(), update: jest.fn() };
const mockSettingsRepo = { create: jest.fn(), findBySellerId: jest.fn(), update: jest.fn() };

// Mock Identity
const mockIdentitySvc = { verifyIdentityAndEligibility: jest.fn() };

describe('Seller Foundation E2E Integration (RC1)', () => {
  const registerSeller = new RegisterSeller(mockSellerRepo as any, mockIdentitySvc as any);
  const createPrefs = new CreatePreferences(mockPrefsRepo as any);
  const createSettings = new CreateSettings(mockSettingsRepo as any);
  const availabilitySvc = new SellerAvailabilityService();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('Pipeline: Verifies Identity -> Creates Seller -> Scaffolds Settings -> Scaffolds Preferences', async () => {
    // 1. Identity Verification & Seller Creation
    mockIdentitySvc.verifyIdentityAndEligibility.mockResolvedValueOnce({ userId: 'u_123', status: 'Active' });
    mockSellerRepo.findByUserId.mockResolvedValueOnce(null);
    
    await registerSeller.execute('s_999', 'u_123', 'my-store', 'My Store', 'Business' as any);
    expect(mockIdentitySvc.verifyIdentityAndEligibility).toHaveBeenCalledWith('u_123');
    expect(mockSellerRepo.create).toHaveBeenCalled();

    // 2. Settings Creation
    await createSettings.execute('s_999');
    expect(mockSettingsRepo.create).toHaveBeenCalled();

    // 3. Preferences Creation
    await createPrefs.execute('s_999');
    expect(mockPrefsRepo.create).toHaveBeenCalled();

    // 4. Default State Resolution
    // Expected default state: Draft, Offline, Hidden -> NOT Shoppable
    const isAvailable = availabilitySvc.resolveAvailability(SellerOperationalStatus.Offline, SellerVisibility.Hidden, SellerStatusCode.Draft);
    expect(isAvailable).toBe(false);
  });
});
