import { ValidationAggregate } from '../domain/ValidationAggregate';

export interface ValidationRepository {
  findById(id: string): Promise<ValidationAggregate | null>;
  findByTargetId(targetId: string): Promise<ValidationAggregate | null>;
  save(aggregate: ValidationAggregate): Promise<void>;
}\n