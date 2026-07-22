export class CatalogId { constructor(public readonly value: string) {} }
export class CatalogVersionId { constructor(public readonly value: number) {} }
export class CatalogReference { constructor(public readonly value: string) {} }
export enum CatalogStatus { DRAFT = 'DRAFT', ACTIVE = 'ACTIVE', ARCHIVED = 'ARCHIVED' }
export enum CatalogType { GLOBAL = 'GLOBAL', REGIONAL = 'REGIONAL', VENDOR = 'VENDOR' }\n