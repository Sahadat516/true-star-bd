export interface CreateLocalizationRequest {
  categoryId: string;
  defaultLocale: string;
}

export interface UpdateLocalizationRequest {
  localizations: any[];
  fallbackPolicy: any;
}

export interface LocalizationResponse {
  id: string;
  categoryId: string;
  localizations: any[];
  fallbackPolicy: any;
  status: string;
  version: number;
}\n