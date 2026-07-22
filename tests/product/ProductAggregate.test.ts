import { ProductAggregate } from '../../product/domain/ProductAggregate';
import { ProductIdentity } from '../../product/domain/ProductIdentity';
import { ProductProfile } from '../../product/domain/ProductProfile';
import { ProductMetadata } from '../../product/domain/ProductMetadata';
import { ProductConfiguration } from '../../product/domain/ProductConfiguration';
import { ProductLifecycle } from '../../product/domain/ProductLifecycle';
import { ProductVersion } from '../../product/domain/ProductVersion';
import { ProductId, SellerProductId, ProductSku, ProductSlug, ProductType } from '../../product/domain/ValueObjects';
import { ProductValidationFailed, InvalidCatalogReference, InvalidCategoryReference, LifecycleViolation } from '../../product/domain/ProductErrors';

describe('ProductAggregate', () => {
  it('should require a valid catalog and category reference', () => {
    const identity = new ProductIdentity(new ProductId('1'), 's1', new SellerProductId('sp1'), new ProductSku('sku1'), new ProductSlug('slug1'));
    
    expect(() => {
      new ProductAggregate(identity, '', 'cat1', new ProductProfile('p1'), new ProductMetadata(), new ProductConfiguration(), new ProductLifecycle(), new ProductVersion());
    }).toThrow(InvalidCatalogReference);

    expect(() => {
      new ProductAggregate(identity, 'cat1', '', new ProductProfile('p1'), new ProductMetadata(), new ProductConfiguration(), new ProductLifecycle(), new ProductVersion());
    }).toThrow(InvalidCategoryReference);
  });

  it('should enforce identity invariants', () => {
    expect(() => {
      new ProductIdentity(new ProductId('1'), 's1', new SellerProductId('sp1'), new ProductSku(''), new ProductSlug('slug1'));
    }).toThrow(); // In reality, ProductPolicy catches this in aggregate constructor
    
    expect(() => {
      const invalidIdentity = new ProductIdentity(new ProductId('1'), '', new SellerProductId('sp1'), new ProductSku('sku1'), new ProductSlug('slug1'));
      new ProductAggregate(invalidIdentity, 'c1', 'c2', new ProductProfile('p1'), new ProductMetadata(), new ProductConfiguration(), new ProductLifecycle(), new ProductVersion());
    }).toThrow(ProductValidationFailed);
  });

  it('should not allow publishing an archived product', () => {
    const identity = new ProductIdentity(new ProductId('1'), 's1', new SellerProductId('sp1'), new ProductSku('sku1'), new ProductSlug('slug1'));
    const aggregate = new ProductAggregate(identity, 'c1', 'c2', new ProductProfile('p1'), new ProductMetadata(), new ProductConfiguration(), new ProductLifecycle(), new ProductVersion());
    
    aggregate.archive();
    expect(() => aggregate.publish()).toThrow(LifecycleViolation);
  });
});\n