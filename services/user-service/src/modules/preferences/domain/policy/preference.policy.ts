export type PreferenceValueType = 'string' | 'number' | 'boolean' | 'enum' | 'object';

export interface PreferenceRule {
  key: string;
  category: string;
  type: PreferenceValueType;
  required?: boolean;
  immutable?: boolean;
  readOnly?: boolean;
  enumValues?: any[];
  min?: number;
  max?: number;
  maxLength?: number;
}

export interface IPreferencePolicyEngine {
  validateUpdate(userId: string, category: string, key: string, value: any): void;
}
