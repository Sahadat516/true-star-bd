export class SeoId { constructor(public readonly value: string) {} }
export class CanonicalUrl { constructor(public readonly value: string | null) {} }
export class MetaTitle { constructor(public readonly value: string) {} }
export class MetaDescription { constructor(public readonly value: string) {} }
export class MetaKeywordSet { constructor(public readonly values: string[]) {} }
export class RobotsDirective { constructor(public readonly value: string) {} }
export class StructuredDataId { constructor(public readonly value: string) {} }
export class SeoVersionId { constructor(public readonly value: number) {} }

export enum SeoStatus { DRAFT = 'DRAFT', ACTIVE = 'ACTIVE', ARCHIVED = 'ARCHIVED' }\n