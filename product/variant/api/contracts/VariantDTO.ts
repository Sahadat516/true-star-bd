export interface CreateVariantRequest {
  productId: string;
  sku: string;
  selections: { code: string; value: string }[];
}

export interface UpdateVariantProfileRequest {
  nameOverride: string;
  descriptionOverride: string;
}

export interface VariantResponse {
  id: string;
  productId: string;
  sku: string;
  combinationHash: string;
  selections: any[];
  profile: any;
  status: string;
  version: number;
}\n