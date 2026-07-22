import { KycVersion, KycProfileData } from './ValueObjects';

export class KycHistory {
  constructor(
    public readonly id: string,
    public readonly kycId: string,
    public readonly version: KycVersion,
    public readonly previousData: Partial<KycProfileData> | null,
    public readonly newData: Partial<KycProfileData>,
    public readonly actor: string,
    public readonly correlationId: string,
    public readonly traceId: string,
    public readonly timestamp: Date = new Date()
  ) {}
}
