export interface CreateCatalogRequest {
  reference: string;
  type: string;
  name: string;
  description: string;
}

export interface UpdateCatalogConfigRequest {
  isPublic: boolean;
  allowVendorExtensions: boolean;
  strictTaxonomy: boolean;
}

export interface CatalogResponse {
  id: string;
  reference: string;
  type: string;
  name: string;
  status: string;
  version: number;
  configuration: any;
  metadata: any;
}\n