export class ProductId { constructor(public readonly value: string) {} }
export class SellerProductId { constructor(public readonly value: string) {} }
export class ProductSku { constructor(public readonly value: string) {} }
export class ProductSlug { constructor(public readonly value: string) {} }
export class ProductVersionId { constructor(public readonly value: number) {} }

export enum ProductStatus { DRAFT = 'DRAFT', PUBLISHED = 'PUBLISHED', ARCHIVED = 'ARCHIVED' }
export enum ProductType { STANDARD = 'STANDARD', DIGITAL = 'DIGITAL', BUNDLE = 'BUNDLE' }\n