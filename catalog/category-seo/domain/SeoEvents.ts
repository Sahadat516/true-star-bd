export interface SeoEvent { type: string; timestamp: Date; }
export class SeoProfileCreated implements SeoEvent { type = 'SeoProfileCreated'; constructor(public readonly seoId: string, public timestamp: Date = new Date()) {} }
export class SeoProfileUpdated implements SeoEvent { type = 'SeoProfileUpdated'; constructor(public readonly seoId: string, public readonly version: number, public timestamp: Date = new Date()) {} }
export class SeoProfileArchived implements SeoEvent { type = 'SeoProfileArchived'; constructor(public readonly seoId: string, public timestamp: Date = new Date()) {} }
export class SeoProfileRestored implements SeoEvent { type = 'SeoProfileRestored'; constructor(public readonly seoId: string, public timestamp: Date = new Date()) {} }
export class CanonicalChanged implements SeoEvent { type = 'CanonicalChanged'; constructor(public readonly seoId: string, public readonly newCanonical: string | null, public timestamp: Date = new Date()) {} }\n