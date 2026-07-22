export interface CatalogEvent { type: string; timestamp: Date; }
export class CatalogCreated implements CatalogEvent { type = 'CatalogCreated'; constructor(public readonly catalogId: string, public timestamp: Date = new Date()) {} }
export class CatalogUpdated implements CatalogEvent { type = 'CatalogUpdated'; constructor(public readonly catalogId: string, public readonly version: number, public timestamp: Date = new Date()) {} }
export class CatalogArchived implements CatalogEvent { type = 'CatalogArchived'; constructor(public readonly catalogId: string, public timestamp: Date = new Date()) {} }
export class CatalogRestored implements CatalogEvent { type = 'CatalogRestored'; constructor(public readonly catalogId: string, public timestamp: Date = new Date()) {} }
export class CatalogVersionCreated implements CatalogEvent { type = 'CatalogVersionCreated'; constructor(public readonly catalogId: string, public readonly newVersion: number, public timestamp: Date = new Date()) {} }\n