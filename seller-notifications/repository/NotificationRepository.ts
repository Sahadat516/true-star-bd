import { NotificationAggregate } from '../domain/NotificationAggregate';

export interface NotificationRepository {
  findById(id: string): Promise<NotificationAggregate | null>;
  findByInboxId(inboxId: string): Promise<NotificationAggregate[]>;
  save(aggregate: NotificationAggregate): Promise<void>;
}\n