export type SettingKey = string;
export type SettingValue = any;

export enum SettingsCategory {
  BusinessProfile = 'BusinessProfile',
  StoreConfiguration = 'StoreConfiguration',
  ContactConfiguration = 'ContactConfiguration',
  LocalizationReference = 'LocalizationReference',
  SecurityConfiguration = 'SecurityConfiguration',
  BrandingReferences = 'BrandingReferences',
  IntegrationSettings = 'IntegrationSettings',
  WebhookSettings = 'WebhookSettings',
  ApiSettings = 'ApiSettings',
  ComplianceReferences = 'ComplianceReferences'
}

export interface SellerSettingItem {
  key: SettingKey;
  value: SettingValue;
  category: SettingsCategory;
}

export type SellerSettingsVersion = number;
