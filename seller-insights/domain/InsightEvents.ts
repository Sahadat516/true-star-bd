export interface InsightEvent { type: string; timestamp: Date; }
export class InsightsCreated implements InsightEvent { type = 'InsightsCreated'; constructor(public readonly insightsId: string, public timestamp: Date = new Date()) {} }
export class SnapshotGenerated implements InsightEvent { type = 'SnapshotGenerated'; constructor(public readonly insightsId: string, public readonly snapshotId: string, public timestamp: Date = new Date()) {} }
export class ReportGenerated implements InsightEvent { type = 'ReportGenerated'; constructor(public readonly insightsId: string, public readonly reportId: string, public timestamp: Date = new Date()) {} }
export class InsightsArchived implements InsightEvent { type = 'InsightsArchived'; constructor(public readonly insightsId: string, public timestamp: Date = new Date()) {} }
export class InsightsRestored implements InsightEvent { type = 'InsightsRestored'; constructor(public readonly insightsId: string, public timestamp: Date = new Date()) {} }\n