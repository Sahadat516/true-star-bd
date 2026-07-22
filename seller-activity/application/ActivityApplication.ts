import { ActivityAggregate } from '../domain/ActivityAggregate';
import { ActivityRepository } from '../repository/ActivityRepository';
import { ActivityTimeline } from '../domain/ActivityTimeline';
import { ActivityEvent } from '../domain/ActivityEvent';
import { SellerReference, TimelineId, ActivityId } from '../domain/ValueObjects';

export class ActivityApplication {
  constructor(private readonly repository: ActivityRepository) {}

  async createActivity(sellerId: string, action: string, resource: string, metadata: any): Promise<void> {
    let aggregate = await this.repository.findBySellerId(sellerId);
    if (!aggregate) {
      aggregate = new ActivityAggregate(new SellerReference(sellerId), new ActivityTimeline(new TimelineId('tl-' + sellerId)));
    }
    
    const event = new ActivityEvent(new ActivityId('act-' + Date.now()), action, resource, metadata);
    aggregate.logActivity(event);
    
    await this.repository.save(aggregate);
    // emit ActivityCreated
    // emit TimelineUpdated
  }

  async getTimeline(sellerId: string): Promise<ActivityAggregate | null> {
    return await this.repository.findBySellerId(sellerId);
  }
}\n