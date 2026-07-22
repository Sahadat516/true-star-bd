import { InsightsId, SellerReference } from './ValueObjects';
export class InsightsProfile {
  constructor(
    public readonly id: InsightsId,
    public readonly sellerReference: SellerReference
  ) {}
}\n