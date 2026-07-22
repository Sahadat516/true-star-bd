export type KycId = string;
export type KycReference = string;
export type KycProfileId = string;
export type NationalityCode = string; // ISO 3166-1 alpha-2 or alpha-3
export type DocumentReferenceId = string;
export type KycVersion = number;

export enum KycIdentityType {
  Passport = 'Passport',
  NationalId = 'NationalId',
  DriversLicense = 'DriversLicense'
}

export interface EncryptedData {
  ciphertext: string;
  iv: string;
}

export interface KycProfileData {
  firstName: EncryptedData;
  lastName: EncryptedData;
  dateOfBirth: EncryptedData;
  nationality: NationalityCode;
  countryOfResidence: NationalityCode;
  primaryIdentityType: KycIdentityType;
  identityReference: EncryptedData;
  taxIdentifier?: EncryptedData;
}

export interface KycMetadata {
  providerId?: string;
  providerStatus?: string;
}
