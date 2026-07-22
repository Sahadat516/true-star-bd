import { DashboardId, SellerReference } from './ValueObjects';
export class DashboardProfile {
  constructor(
    public readonly id: DashboardId,
    public readonly sellerReference: SellerReference
  ) {}
}\n