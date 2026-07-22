export class TaxonomyId { constructor(public readonly value: string) {} }
export class ClassificationRuleId { constructor(public readonly value: string) {} }
export class TemplateId { constructor(public readonly value: string) {} }
export class ConstraintId { constructor(public readonly value: string) {} }
export class SynonymId { constructor(public readonly value: string) {} }
export class CanonicalNameId { constructor(public readonly value: string) {} }
export class TaxonomyVersionId { constructor(public readonly value: number) {} }
export enum TaxonomyStatus { DRAFT = 'DRAFT', ACTIVE = 'ACTIVE', ARCHIVED = 'ARCHIVED' }\n