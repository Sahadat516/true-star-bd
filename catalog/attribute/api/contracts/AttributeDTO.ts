export interface CreateAttributeRequest {
  code: string;
  name: string;
  type: string;
}

export interface UpdateAttributeConfigRequest {
  isRequired: boolean;
  isSearchable: boolean;
  isFilterable: boolean;
  isComparable: boolean;
  isVariant: boolean;
  isLocalizable: boolean;
  validationRules: Record<string, any>;
}

export interface AttributeResponse {
  id: string;
  code: string;
  name: string;
  type: string;
  status: string;
  version: number;
  configuration: any;
  metadata: any;
}\n