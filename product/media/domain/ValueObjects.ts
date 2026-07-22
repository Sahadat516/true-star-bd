export class MediaId { constructor(public readonly value: string) {} }
export class AssetId { constructor(public readonly value: string) {} }
export class CollectionId { constructor(public readonly value: string) {} }
export class MediaVersionId { constructor(public readonly value: number) {} }
export class MediaReferenceId { constructor(public readonly value: string) {} }
export class Checksum { constructor(public readonly value: string) {} }
export class MimeType { constructor(public readonly value: string) {} }

export enum MediaType { IMAGE = 'IMAGE', VIDEO = 'VIDEO', MODEL_3D = 'MODEL_3D', DOCUMENT = 'DOCUMENT' }
export enum MediaStatus { DRAFT = 'DRAFT', PUBLISHED = 'PUBLISHED', ARCHIVED = 'ARCHIVED' }\n