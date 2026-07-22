import { ModerationAggregate } from '../domain/ModerationAggregate';

export interface ModerationRepository {
  findById(id: string): Promise<ModerationAggregate | null>;
  save(aggregate: ModerationAggregate): Promise<void>;
  findPending(): Promise<ModerationAggregate[]>;
}\n