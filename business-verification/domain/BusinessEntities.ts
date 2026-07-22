import { RegistrationReference, TaxReference, RepresentativeReference, BusinessType, EncryptedData } from './ValueObjects';

export class BusinessRegistration {
  constructor(
    public readonly registrationNumber: EncryptedData,
    public readonly countryOfRegistration: string,
    public readonly dateOfIncorporation: Date
  ) {}
}

export class TaxRegistration {
  constructor(
    public readonly taxIdentifier: EncryptedData,
    public readonly issuingCountry: string
  ) {}
}

export class AuthorizedRepresentative {
  constructor(
    public readonly representativeId: RepresentativeReference,
    public readonly relationship: string,
    public readonly isVerified: boolean = false
  ) {}
}

export class LegalEntity {
  constructor(
    public readonly legalName: EncryptedData,
    public readonly businessType: BusinessType,
    public readonly registration: BusinessRegistration,
    public readonly taxRegistration: TaxRegistration,
    public readonly addressReference: EncryptedData
  ) {}
}

export interface BusinessMetadata {
  providerId?: string;
  notes?: string;
}

export class BusinessProfile {
  constructor(
    public readonly entity: LegalEntity,
    public readonly representative: AuthorizedRepresentative,
    public readonly metadata: BusinessMetadata = {}
  ) {}
}
