import { BusinessVerificationAggregate } from '../../business-verification/domain/BusinessVerificationAggregate';
import { BusinessProfile, LegalEntity, BusinessRegistration, TaxRegistration, AuthorizedRepresentative } from '../../business-verification/domain/BusinessEntities';
import { BusinessType } from '../../business-verification/domain/ValueObjects';
import { ImmutableRegistrationViolation, InvalidBusinessType } from '../../business-verification/domain/BusinessErrors';

describe('Business Verification Domain Foundation', () => {
  const encMock = { ciphertext: 'xxx', iv: 'yyy' };
  
  const validProfile = new BusinessProfile(
    new LegalEntity(
      encMock, BusinessType.LLC,
      new BusinessRegistration(encMock, 'US', new Date()),
      new TaxRegistration(encMock, 'US'),
      encMock
    ),
    new AuthorizedRepresentative('rep-123', 'CEO')
  );

  it('creates aggregate, validates, and initializes audit log', () => {
    const agg = BusinessVerificationAggregate.create('b1', 's1', validProfile, 'actor', 'trace');
    expect(agg.version).toBe(1);
    expect(agg.history.length).toBe(1);
    expect(agg.profile.entity.businessType).toBe(BusinessType.LLC);
  });

  it('rejects invalid business types via Policy Engine', () => {
    const invalidProfile = { ...validProfile, entity: { ...validProfile.entity, businessType: 'INVALID' as any } } as any;
    expect(() => BusinessVerificationAggregate.create('b1', 's1', invalidProfile, 'actor', 'trace')).toThrow(InvalidBusinessType);
  });

  it('prevents modifying immutable registration references post-creation', () => {
    const agg = BusinessVerificationAggregate.create('b1', 's1', validProfile, 'actor', 'trace');
    
    const mutantRegistration = new BusinessRegistration(encMock, 'CA', new Date());
    const mutantEntity = new LegalEntity(encMock, BusinessType.LLC, mutantRegistration, validProfile.entity.taxRegistration, encMock);
    const mutantProfile = new BusinessProfile(mutantEntity, validProfile.representative);
    
    expect(() => agg.updateProfile(mutantProfile, 'actor', 'trace')).toThrow(ImmutableRegistrationViolation);
  });
});
