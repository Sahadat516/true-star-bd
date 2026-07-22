export interface IntegrationEventMetadata {
  correlationId: string;
  traceId?: string;
  timestamp: string;
}

export abstract class BaseLocalizationIntegrationEvent {
  public readonly eventId: string;
  public readonly eventVersion = '1.0';
  constructor(public readonly aggregateId: string, public readonly metadata: IntegrationEventMetadata) {
    this.eventId = require('crypto').randomUUID();
  }
}

export class UserLocalizationCreatedIntegrationEvent extends BaseLocalizationIntegrationEvent {}

export class UserLocalizationUpdatedIntegrationEvent extends BaseLocalizationIntegrationEvent {
  constructor(
    aggregateId: string,
    public readonly aggregateVersion: number,
    public readonly payload: any,
    metadata: IntegrationEventMetadata
  ) {
    super(aggregateId, metadata);
  }
}

export class UserLocalizationResetIntegrationEvent extends BaseLocalizationIntegrationEvent {
  constructor(
    aggregateId: string,
    public readonly aggregateVersion: number,
    metadata: IntegrationEventMetadata
  ) {
    super(aggregateId, metadata);
  }
}
