import { AttributeAggregate } from '../domain/AttributeAggregate';

export interface AttributeRepository {
  findById(id: string): Promise<AttributeAggregate | null>;
  countByCode(code: string): Promise<number>;
  save(aggregate: AttributeAggregate): Promise<void>;
}\n