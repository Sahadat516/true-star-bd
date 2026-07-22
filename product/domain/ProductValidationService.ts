import { ProductIdentity } from './ProductIdentity';
import { ProductPolicy } from './ProductPolicy';

export class ProductValidationService {
  static validate(identity: ProductIdentity, catalogId: string, categoryId: string) {
    ProductPolicy.validateIdentity(identity);
    ProductPolicy.validateReferences(catalogId, categoryId);
  }
}\n