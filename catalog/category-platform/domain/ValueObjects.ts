export class CategoryPlatformId { constructor(public readonly value: string) {} }
export class GovernanceId { constructor(public readonly value: string) {} }
export class AdministrationId { constructor(public readonly value: string) {} }
export class CategoryPolicyId { constructor(public readonly value: string) {} }
export class CategoryVersionId { constructor(public readonly value: number) {} }

export enum PublicationState { DRAFT = 'DRAFT', PUBLISHED = 'PUBLISHED', ARCHIVED = 'ARCHIVED' }
export enum ApprovalState { PENDING = 'PENDING', APPROVED = 'APPROVED', REJECTED = 'REJECTED' }\n