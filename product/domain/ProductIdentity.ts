import { ProductId, SellerProductId, ProductSku, ProductSlug, ProductType } from './ValueObjects';

export class ProductIdentity {
  constructor(
    public readonly id: ProductId,
    public readonly sellerId: string,
    public sellerProductId: SellerProductId,
    public sku: ProductSku,
    public slug: ProductSlug,
    public type: ProductType = ProductType.STANDARD
  ) {}
}\n