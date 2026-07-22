import { VariantId, VariantSku, VariantCombinationHash, VariantType } from './ValueObjects';

export class VariantIdentity {
  constructor(
    public readonly id: VariantId,
    public readonly productId: string,
    public sku: VariantSku,
    public combinationHash: VariantCombinationHash,
    public type: VariantType = VariantType.PHYSICAL
  ) {}
}\n