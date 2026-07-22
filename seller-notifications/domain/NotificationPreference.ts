import { PreferenceId, SellerReference } from './ValueObjects';
export class NotificationPreference {
  constructor(
    public readonly id: PreferenceId,
    public readonly sellerReference: SellerReference,
    public emailEnabled: boolean = true,
    public pushEnabled: boolean = true
  ) {}
}\n