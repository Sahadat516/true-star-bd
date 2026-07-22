import { ProductAggregate } from '../domain/ProductAggregate';

export interface ProductRepository {
  findById(id: string): Promise<ProductAggregate | null>;
  findBySku(sellerId: string, sku: string): Promise<ProductAggregate | null>;
  findBySlug(slug: string): Promise<ProductAggregate | null>;
  save(aggregate: ProductAggregate): Promise<void>;
}\n