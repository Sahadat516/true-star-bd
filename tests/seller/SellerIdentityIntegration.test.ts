import { RegisterSeller } from '../../seller/application/SellerApplication';
import { SellerIdentityService, SellerIdentityResolver, SellerIdentityValidator } from '../../seller/domain/SellerIdentityServices';
import { DuplicateSellerRegistration, IdentityNotFound, UserNotEligible } from '../../seller/domain/SellerErrors';
import { SellerTypeCode } from '../../seller/domain/ValueObjects';

const mockRepo = {
  findByUserId: jest.fn(),
  create: jest.fn(),
  findById: jest.fn(),
  update: jest.fn(),
  exists: jest.fn(),
  archive: jest.fn(),
  restore: jest.fn()
};

const mockLookup = { getUserById: jest.fn() };
const mockStatus = { isEligibleForSelling: jest.fn() };

describe('Seller Identity Integration', () => {
  let registerSeller: RegisterSeller;

  beforeEach(() => {
    const resolver = new SellerIdentityResolver(mockLookup);
    const validator = new SellerIdentityValidator(mockStatus);
    const identityService = new SellerIdentityService(resolver, validator);
    registerSeller = new RegisterSeller(mockRepo as any, identityService);
    jest.clearAllMocks();
  });

  it('rejects duplicate registration attempt for the same user', async () => {
    mockRepo.findByUserId.mockResolvedValueOnce({}); 
    await expect(registerSeller.execute('1', 'u1', 'slug', 'name', SellerTypeCode.Individual))
      .rejects.toThrow(DuplicateSellerRegistration);
  });

  it('rejects if identity is not found (User does not exist)', async () => {
    mockRepo.findByUserId.mockResolvedValueOnce(null);
    mockLookup.getUserById.mockResolvedValueOnce(null);
    await expect(registerSeller.execute('1', 'u1', 'slug', 'name', SellerTypeCode.Individual))
      .rejects.toThrow(IdentityNotFound);
  });

  it('rejects if user is found but not eligible (e.g. suspended)', async () => {
    mockRepo.findByUserId.mockResolvedValueOnce(null);
    mockLookup.getUserById.mockResolvedValueOnce({ userId: 'u1', status: 'Suspended' });
    mockStatus.isEligibleForSelling.mockResolvedValueOnce(false);
    
    await expect(registerSeller.execute('1', 'u1', 'slug', 'name', SellerTypeCode.Individual))
      .rejects.toThrow(UserNotEligible);
  });

  it('successfully registers an eligible user', async () => {
    mockRepo.findByUserId.mockResolvedValueOnce(null);
    mockLookup.getUserById.mockResolvedValueOnce({ userId: 'u1', status: 'Active' });
    mockStatus.isEligibleForSelling.mockResolvedValueOnce(true);
    
    await registerSeller.execute('1', 'u1', 'slug', 'name', SellerTypeCode.Individual);
    expect(mockRepo.create).toHaveBeenCalled();
  });
});
