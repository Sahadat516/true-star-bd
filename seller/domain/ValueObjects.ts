export type SellerId = string;
export type SellerCode = string;
export type SellerDisplayName = string;
export type SellerSlug = string;

export enum SellerStatusCode {
  Draft = 'Draft',
  PendingVerification = 'PendingVerification',
  PendingApproval = 'PendingApproval',
  Active = 'Active',
  Restricted = 'Restricted',
  Suspended = 'Suspended',
  UnderInvestigation = 'UnderInvestigation',
  Closed = 'Closed',
  Archived = 'Archived',
  Deleted = 'Deleted'
}

export enum SellerOperationalStatus {
  Online = 'Online',
  Offline = 'Offline',
  Maintenance = 'Maintenance',
  VacationMode = 'VacationMode',
  ReadOnly = 'ReadOnly'
}

export enum SellerVisibility {
  Visible = 'Visible',
  Hidden = 'Hidden',
  Featured = 'Featured',
  RestrictedVisibility = 'RestrictedVisibility',
  UnderReview = 'UnderReview'
}

export type SellerFlag = string;

export enum SellerTypeCode {
  Individual = 'Individual',
  Business = 'Business'
}

export interface SellerMetadata {
  [key: string]: any;
}
