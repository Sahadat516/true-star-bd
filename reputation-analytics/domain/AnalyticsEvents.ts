export interface AnalyticsEvent { type: string; timestamp: Date; }
export class AnalyticsCreated implements AnalyticsEvent { type = 'AnalyticsCreated'; constructor(public readonly analyticsId: string, public timestamp: Date = new Date()) {} }
export class SnapshotUpdated implements AnalyticsEvent { type = 'SnapshotUpdated'; constructor(public readonly analyticsId: string, public readonly snapshotId: string, public timestamp: Date = new Date()) {} }
export class TrendCalculated implements AnalyticsEvent { type = 'TrendCalculated'; constructor(public readonly analyticsId: string, public timestamp: Date = new Date()) {} }
export class AnalyticsArchived implements AnalyticsEvent { type = 'AnalyticsArchived'; constructor(public readonly analyticsId: string, public timestamp: Date = new Date()) {} }
export class AnalyticsRestored implements AnalyticsEvent { type = 'AnalyticsRestored'; constructor(public readonly analyticsId: string, public timestamp: Date = new Date()) {} }\n