export interface IntegrationEventMetadata {
  correlationId: string;
  traceId?: string;
  timestamp: string;
}

export abstract class BaseIntegrationEvent {
  public readonly eventId: string;
  public readonly eventVersion = '1.0';
  constructor(public readonly aggregateId: string, public readonly metadata: IntegrationEventMetadata) {
    this.eventId = require('crypto').randomUUID();
  }
}

export class UserPreferencesUpdatedIntegrationEvent extends BaseIntegrationEvent {
  constructor(
    aggregateId: string,
    public readonly aggregateVersion: number,
    public readonly payload: any,
    metadata: IntegrationEventMetadata
  ) {
    super(aggregateId, metadata);
  }
}
