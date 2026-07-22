export interface MediaEvent { type: string; timestamp: Date; }
export class MediaCreated implements MediaEvent { type = 'MediaCreated'; constructor(public readonly mediaId: string, public timestamp: Date = new Date()) {} }
export class MediaUpdated implements MediaEvent { type = 'MediaUpdated'; constructor(public readonly mediaId: string, public timestamp: Date = new Date()) {} }
export class MediaArchived implements MediaEvent { type = 'MediaArchived'; constructor(public readonly mediaId: string, public timestamp: Date = new Date()) {} }
export class MediaRestored implements MediaEvent { type = 'MediaRestored'; constructor(public readonly mediaId: string, public timestamp: Date = new Date()) {} }
export class PrimaryMediaAssigned implements MediaEvent { type = 'PrimaryMediaAssigned'; constructor(public readonly mediaId: string, public readonly assetId: string, public timestamp: Date = new Date()) {} }
export class MediaCollectionReordered implements MediaEvent { type = 'MediaCollectionReordered'; constructor(public readonly mediaId: string, public timestamp: Date = new Date()) {} }
export class MediaVersionCreated implements MediaEvent { type = 'MediaVersionCreated'; constructor(public readonly mediaId: string, public readonly version: number, public timestamp: Date = new Date()) {} }\n