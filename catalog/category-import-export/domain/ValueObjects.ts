export class JobId { constructor(public readonly value: string) {} }
export class BatchId { constructor(public readonly value: string) {} }
export class MappingProfileId { constructor(public readonly value: string) {} }
export class FieldMappingId { constructor(public readonly value: string) {} }
export class ValidationReportId { constructor(public readonly value: string) {} }
export class ConflictId { constructor(public readonly value: string) {} }
export class ImportExportVersionId { constructor(public readonly value: number) {} }

export enum JobType { IMPORT = 'IMPORT', EXPORT = 'EXPORT' }
export enum JobStatus { DRAFT = 'DRAFT', QUEUED = 'QUEUED', VALIDATING = 'VALIDATING', VALIDATED = 'VALIDATED', RUNNING = 'RUNNING', COMPLETED = 'COMPLETED', FAILED = 'FAILED', CANCELLED = 'CANCELLED' }\n