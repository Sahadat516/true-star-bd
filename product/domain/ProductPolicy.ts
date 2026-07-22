import { ProductIdentity } from './ProductIdentity';
import { ProductValidationFailed, InvalidCatalogReference, InvalidCategoryReference } from './ProductErrors';

export class ProductPolicy {
  static validateIdentity(identity: ProductIdentity) {
    if (!identity.sellerId) throw new ProductValidationFailed("Seller ID is required.");
    if (!identity.sku.value) throw new ProductValidationFailed("Product SKU is required.");
    if (!identity.slug.value) throw new ProductValidationFailed("Product Slug is required.");
  }

  static validateReferences(catalogId: string, categoryId: string) {
    if (!catalogId) throw new InvalidCatalogReference("Catalog Reference is required.");
    if (!categoryId) throw new InvalidCategoryReference("Category Reference is required.");
  }
}\n