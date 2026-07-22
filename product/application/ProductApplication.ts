import { ProductAggregate } from '../domain/ProductAggregate';
import { ProductRepository } from '../repository/ProductRepository';
import { ProductIdentity } from '../domain/ProductIdentity';
import { ProductProfile } from '../domain/ProductProfile';
import { ProductMetadata } from '../domain/ProductMetadata';
import { ProductConfiguration } from '../domain/ProductConfiguration';
import { ProductLifecycle } from '../domain/ProductLifecycle';
import { ProductVersion } from '../domain/ProductVersion';
import { ProductId, SellerProductId, ProductSku, ProductSlug, ProductType } from '../domain/ValueObjects';
import { DuplicateSku, DuplicateSlug } from '../domain/ProductErrors';

export class ProductApplication {
  constructor(private readonly repository: ProductRepository) {}

  async createProduct(
    sellerId: string, sellerProductId: string, sku: string, slug: string, 
    catalogId: string, categoryId: string, name: string
  ): Promise<ProductAggregate> {
    
    const existingSku = await this.repository.findBySku(sellerId, sku);
    if (existingSku) throw new DuplicateSku(`SKU ${sku} already exists for seller.`);

    const existingSlug = await this.repository.findBySlug(slug);
    if (existingSlug) throw new DuplicateSlug(`Slug ${slug} is already in use globally.`);

    const identity = new ProductIdentity(
      new ProductId('prod-' + Date.now()),
      sellerId,
      new SellerProductId(sellerProductId),
      new ProductSku(sku),
      new ProductSlug(slug),
      ProductType.STANDARD
    );

    const aggregate = new ProductAggregate(
      identity,
      catalogId,
      categoryId,
      new ProductProfile(name),
      new ProductMetadata(),
      new ProductConfiguration(),
      new ProductLifecycle(),
      new ProductVersion()
    );

    await this.repository.save(aggregate);
    // emit ProductCreated
    return aggregate;
  }

  async updateProductProfile(productId: string, profile: ProductProfile): Promise<void> {
    const aggregate = await this.repository.findById(productId);
    if (!aggregate) throw new Error("Product not found");

    aggregate.updateProfile(profile);
    await this.repository.save(aggregate);
    // emit ProductUpdated
  }

  async archiveProduct(productId: string): Promise<void> {
    const aggregate = await this.repository.findById(productId);
    if (!aggregate) throw new Error("Product not found");

    aggregate.archive();
    await this.repository.save(aggregate);
    // emit ProductArchived
  }

  async restoreProduct(productId: string): Promise<void> {
    const aggregate = await this.repository.findById(productId);
    if (!aggregate) throw new Error("Product not found");

    aggregate.restore();
    await this.repository.save(aggregate);
    // emit ProductRestored
  }

  async getProduct(productId: string): Promise<ProductAggregate | null> {
    return await this.repository.findById(productId);
  }

  async validateProduct(productId: string): Promise<boolean> {
    const aggregate = await this.repository.findById(productId);
    return aggregate !== null && !aggregate.isDeleted;
  }
}\n