import { AnalyticsId, SellerReference } from './ValueObjects';
export class AnalyticsProfile {
  constructor(
    public readonly id: AnalyticsId,
    public readonly sellerReference: SellerReference
  ) {}
}\n