export type BusinessId = string;
export type LegalEntityId = string;
export type RegistrationReference = string;
export type TaxReference = string;
export type RepresentativeReference = string;
export type BusinessVersion = number;

export enum BusinessType {
  LLC = 'LLC',
  Corporation = 'Corporation',
  Partnership = 'Partnership',
  SoleProprietor = 'SoleProprietor'
}

export interface EncryptedData {
  ciphertext: string;
  iv: string;
}
