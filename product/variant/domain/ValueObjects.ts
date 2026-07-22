export class VariantId { constructor(public readonly value: string) {} }
export class VariantSku { constructor(public readonly value: string) {} }
export class VariantVersionId { constructor(public readonly value: number) {} }
export class AttributeSelectionId { constructor(public readonly value: string) {} }
export class VariantCombinationHash { constructor(public readonly value: string) {} }

export enum VariantStatus { DRAFT = 'DRAFT', ACTIVE = 'ACTIVE', ARCHIVED = 'ARCHIVED' }
export enum VariantType { PHYSICAL = 'PHYSICAL', DIGITAL = 'DIGITAL', SERVICE = 'SERVICE' }\n