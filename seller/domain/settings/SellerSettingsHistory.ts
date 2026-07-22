import { SellerSettingItem, SellerSettingsVersion } from './ValueObjects';

export class SellerSettingsHistory {
  constructor(
    public readonly id: string,
    public readonly sellerId: string,
    public readonly version: SellerSettingsVersion,
    public readonly previousValues: Record<string, SellerSettingItem>,
    public readonly newValues: Record<string, SellerSettingItem>,
    public readonly actor: string,
    public readonly correlationId: string,
    public readonly traceId: string,
    public readonly timestamp: Date = new Date()
  ) {}
}
