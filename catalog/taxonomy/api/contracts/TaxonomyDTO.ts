export interface CreateTaxonomyRequest {
  categoryId: string;
}

export interface UpdateTaxonomyRequest {
  canonicalNames: any[];
  synonyms: any[];
  templates: any[];
  constraints: any[];
  rules: any[];
  localization: any;
}

export interface TaxonomyResponse {
  id: string;
  categoryId: string;
  definition: any;
  status: string;
  version: number;
}\n