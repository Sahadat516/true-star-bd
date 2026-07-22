export type PreferenceKey = string;
export type PreferenceValue = any;

export enum PreferenceCategory {
  Listing = 'Listing',
  Inventory = 'Inventory',
  OrderProcessing = 'OrderProcessing',
  StoreDisplay = 'StoreDisplay',
  Vacation = 'Vacation',
  BusinessOperation = 'BusinessOperation',
  FeatureFlag = 'FeatureFlag',
  AI = 'AI'
}

export interface SellerPreferenceItem {
  key: PreferenceKey;
  value: PreferenceValue;
  category: PreferenceCategory;
}

export type SellerPreferenceVersion = number;
