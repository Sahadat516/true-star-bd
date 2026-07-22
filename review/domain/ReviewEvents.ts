export interface ReviewEvent { type: string; timestamp: Date; }
export class ReviewCreated implements ReviewEvent { type = 'ReviewCreated'; constructor(public readonly reviewId: string, public timestamp: Date = new Date()) {} }
export class ReviewUpdated implements ReviewEvent { type = 'ReviewUpdated'; constructor(public readonly reviewId: string, public readonly version: number, public timestamp: Date = new Date()) {} }
export class SellerReplied implements ReviewEvent { type = 'SellerReplied'; constructor(public readonly reviewId: string, public readonly replyId: string, public timestamp: Date = new Date()) {} }
export class ReviewReported implements ReviewEvent { type = 'ReviewReported'; constructor(public readonly reviewId: string, public readonly reporterId: string, public timestamp: Date = new Date()) {} }
export class ReviewArchived implements ReviewEvent { type = 'ReviewArchived'; constructor(public readonly reviewId: string, public timestamp: Date = new Date()) {} }\n