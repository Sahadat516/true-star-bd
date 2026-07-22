import { SellerPreferenceItem, SellerPreferenceVersion } from './ValueObjects';

export class SellerPreferenceHistory {
  constructor(
    public readonly id: string,
    public readonly sellerId: string,
    public readonly version: SellerPreferenceVersion,
    public readonly previousValues: Record<string, SellerPreferenceItem>,
    public readonly newValues: Record<string, SellerPreferenceItem>,
    public readonly actor: string,
    public readonly correlationId: string,
    public readonly traceId: string,
    public readonly timestamp: Date = new Date()
  ) {}
}
