export class CategoryId { constructor(public readonly value: string) {} }
export class ParentCategoryId { constructor(public readonly value: string | null) {} }
export class CategorySlug { constructor(public readonly value: string) {} }
export class CategoryPath { constructor(public readonly value: string) {} }
export class CategoryVersionId { constructor(public readonly value: number) {} }
export enum CategoryStatus { DRAFT = 'DRAFT', ACTIVE = 'ACTIVE', ARCHIVED = 'ARCHIVED' }\n