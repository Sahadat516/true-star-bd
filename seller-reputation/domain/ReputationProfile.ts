import { ReputationId } from './ValueObjects';
export class ReputationProfile {
  constructor(
    public readonly id: ReputationId,
    public readonly sellerId: string,
    public readonly storeId: string
  ) {}
}\n