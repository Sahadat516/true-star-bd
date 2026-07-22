export interface ProductEvent { type: string; timestamp: Date; }
export class ProductCreated implements ProductEvent { type = 'ProductCreated'; constructor(public readonly productId: string, public timestamp: Date = new Date()) {} }
export class ProductUpdated implements ProductEvent { type = 'ProductUpdated'; constructor(public readonly productId: string, public timestamp: Date = new Date()) {} }
export class ProductArchived implements ProductEvent { type = 'ProductArchived'; constructor(public readonly productId: string, public timestamp: Date = new Date()) {} }
export class ProductRestored implements ProductEvent { type = 'ProductRestored'; constructor(public readonly productId: string, public timestamp: Date = new Date()) {} }
export class ProductVersionCreated implements ProductEvent { type = 'ProductVersionCreated'; constructor(public readonly productId: string, public readonly version: number, public timestamp: Date = new Date()) {} }\n