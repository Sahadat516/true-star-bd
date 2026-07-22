import { VariantAggregate } from '../domain/VariantAggregate';

export interface VariantRepository {
  findById(id: string): Promise<VariantAggregate | null>;
  findBySku(sku: string): Promise<VariantAggregate | null>;
  findByCombinationHash(productId: string, hash: string): Promise<VariantAggregate | null>;
  save(aggregate: VariantAggregate): Promise<void>;
}\n