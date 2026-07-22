export type DocumentId = string;
export type DocumentReferenceId = string;
export type StorageKey = string;
export type HashValue = string;
export type MimeType = string;
export type DocumentVersion = number;
export type FileSignature = string;

export enum DocumentCategory {
  IdentityDocument = 'IdentityDocument',
  BusinessRegistration = 'BusinessRegistration',
  TaxDocument = 'TaxDocument',
  AddressProof = 'AddressProof',
  BankDocument = 'BankDocument',
  StoreCertificate = 'StoreCertificate',
  ComplianceDocument = 'ComplianceDocument',
  LegalAttachment = 'LegalAttachment',
  Other = 'Other'
}

export type DocumentType = string;

export class Checksum {
  constructor(
    public readonly hash: HashValue,
    public readonly algorithm: string = 'SHA-256'
  ) {}
}

export class StorageReference {
  constructor(
    public readonly bucket: string,
    public readonly key: StorageKey,
    public readonly provider: string
  ) {}
}

export interface DocumentMetadata {
  fileSizeInBytes: number;
  mimeType: MimeType;
  fileName: string; 
  uploadedBy: string;
  isEncrypted: boolean;
  notes?: string;
}
