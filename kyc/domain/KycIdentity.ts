import { KycIdentityType, EncryptedData } from './ValueObjects';

export class KycIdentity {
  constructor(
    public readonly type: KycIdentityType,
    public readonly reference: EncryptedData,
    public readonly isVerified: boolean = false
  ) {}

  public verify(): KycIdentity {
    return new KycIdentity(this.type, this.reference, true);
  }
}
