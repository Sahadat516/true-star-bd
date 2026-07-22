import { OperationsId, SellerReference } from './ValueObjects';
export class OperationsProfile {
  constructor(
    public readonly id: OperationsId,
    public readonly sellerReference: SellerReference
  ) {}
}\n