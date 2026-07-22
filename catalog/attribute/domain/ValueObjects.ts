export class AttributeId { constructor(public readonly value: string) {} }
export class AttributeCode { constructor(public readonly value: string) {} }
export class AttributeVersionId { constructor(public readonly value: number) {} }
export class ValidationRuleId { constructor(public readonly value: string) {} }

export enum AttributeStatus { DRAFT = 'DRAFT', ACTIVE = 'ACTIVE', ARCHIVED = 'ARCHIVED' }
export enum AttributeType { 
  TEXT = 'TEXT', NUMBER = 'NUMBER', BOOLEAN = 'BOOLEAN', DECIMAL = 'DECIMAL', 
  DATE = 'DATE', DATETIME = 'DATETIME', ENUM = 'ENUM', MULTI_SELECT = 'MULTI_SELECT', 
  JSON = 'JSON', REFERENCE = 'REFERENCE', URL = 'URL', RICH_TEXT = 'RICH_TEXT' 
}\n