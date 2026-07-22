import { IndividualKycAggregate } from '../../kyc/domain/IndividualKycAggregate';
import { KycIdentityType } from '../../kyc/domain/ValueObjects';
import { InvalidNationality, ImmutableReferenceViolation } from '../../kyc/domain/KycErrors';

describe('Individual KYC Domain Foundation', () => {
  // Mock Encrypted Data
  const encMock = { ciphertext: 'xxx', iv: 'yyy' };
  const validData = {
    firstName: encMock, lastName: encMock, dateOfBirth: encMock,
    nationality: 'US', countryOfResidence: 'US',
    primaryIdentityType: KycIdentityType.Passport,
    identityReference: encMock
  };

  it('creates a profile securely and maintains audit log', () => {
    const agg = IndividualKycAggregate.create('k1', 's1', 'v1', validData, 'actor', 'trace');
    expect(agg.version).toBe(1);
    expect(agg.history.length).toBe(1);
    expect(agg.data.nationality).toBe('US');
  });

  it('validates supported nationalities through the policy engine', () => {
    const invalidData = { ...validData, nationality: 'XYZ' };
    expect(() => IndividualKycAggregate.create('k1', 's1', 'v1', invalidData, 'actor', 'trace')).toThrow(InvalidNationality);
  });

  it('prevents mutating immutable identity references after creation', () => {
    const agg = IndividualKycAggregate.create('k1', 's1', 'v1', validData, 'actor', 'trace');
    expect(() => agg.updateProfile({ primaryIdentityType: KycIdentityType.NationalId }, 'actor', 'trace'))
      .toThrow(ImmutableReferenceViolation);
  });
});
