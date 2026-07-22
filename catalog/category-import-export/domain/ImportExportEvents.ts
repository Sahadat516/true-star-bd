export interface JobEvent { type: string; timestamp: Date; }
export class ImportJobCreated implements JobEvent { type = 'ImportJobCreated'; constructor(public readonly jobId: string, public timestamp: Date = new Date()) {} }
export class ExportJobCreated implements JobEvent { type = 'ExportJobCreated'; constructor(public readonly jobId: string, public timestamp: Date = new Date()) {} }
export class ValidationCompleted implements JobEvent { type = 'ValidationCompleted'; constructor(public readonly jobId: string, public timestamp: Date = new Date()) {} }
export class JobStarted implements JobEvent { type = 'JobStarted'; constructor(public readonly jobId: string, public timestamp: Date = new Date()) {} }
export class JobCompleted implements JobEvent { type = 'JobCompleted'; constructor(public readonly jobId: string, public timestamp: Date = new Date()) {} }
export class JobFailed implements JobEvent { type = 'JobFailed'; constructor(public readonly jobId: string, public timestamp: Date = new Date()) {} }
export class JobCancelled implements JobEvent { type = 'JobCancelled'; constructor(public readonly jobId: string, public timestamp: Date = new Date()) {} }\n