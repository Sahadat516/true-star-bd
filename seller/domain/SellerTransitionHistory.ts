import { SellerStatusCode } from './ValueObjects';

export class SellerTransitionHistory {
  constructor(
    public readonly id: string, // Unique ID for this specific history record
    public readonly sellerId: string,
    public readonly fromState: SellerStatusCode,
    public readonly toState: SellerStatusCode,
    public readonly actor: string,
    public readonly reason: string,
    public readonly correlationId: string,
    public readonly timestamp: Date = new Date()
  ) {}
}
