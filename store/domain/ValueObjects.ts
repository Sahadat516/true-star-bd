export type StoreId = string;
export type StoreCode = string;
export type StoreSlug = string;
export type StoreReference = string;
export type StoreVersionId = number;

export enum StoreState {
  Draft = 'Draft',
  PendingActivation = 'PendingActivation',
  Active = 'Active',
  Suspended = 'Suspended',
  Hidden = 'Hidden',
  Closed = 'Closed',
  Archived = 'Archived'
}

export class StoreProfile {
  constructor(
    public name: string,
    public description: string,
    public type: string
  ) {}
}

export class StoreVisibility {
  constructor(
    public isPublic: boolean = false,
    public regions: string[] = ['GLOBAL']
  ) {}
}

export class StoreMetadata {
  constructor(
    public language: string = 'en',
    public brandReferences: string[] = []
  ) {}
}

export class StoreVersion {
  constructor(
    public readonly versionId: StoreVersionId,
    public readonly changedAt: Date = new Date(),
    public readonly reason: string
  ) {}
}
