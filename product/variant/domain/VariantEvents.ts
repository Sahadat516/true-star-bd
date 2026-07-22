export interface VariantEvent { type: string; timestamp: Date; }
export class VariantCreated implements VariantEvent { type = 'VariantCreated'; constructor(public readonly variantId: string, public timestamp: Date = new Date()) {} }
export class VariantUpdated implements VariantEvent { type = 'VariantUpdated'; constructor(public readonly variantId: string, public timestamp: Date = new Date()) {} }
export class VariantArchived implements VariantEvent { type = 'VariantArchived'; constructor(public readonly variantId: string, public timestamp: Date = new Date()) {} }
export class VariantRestored implements VariantEvent { type = 'VariantRestored'; constructor(public readonly variantId: string, public timestamp: Date = new Date()) {} }
export class VariantVersionCreated implements VariantEvent { type = 'VariantVersionCreated'; constructor(public readonly variantId: string, public readonly version: number, public timestamp: Date = new Date()) {} }\n