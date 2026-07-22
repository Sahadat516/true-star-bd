export class AnalyticsAlreadyExists extends Error { constructor(message: string) { super(message); this.name = "AnalyticsAlreadyExists"; } }
export class InvalidMetricsSnapshot extends Error { constructor(message: string) { super(message); this.name = "InvalidMetricsSnapshot"; } }
export class TrendCorrupted extends Error { constructor(message: string) { super(message); this.name = "TrendCorrupted"; } }
export class BenchmarkReferenceInvalid extends Error { constructor(message: string) { super(message); this.name = "BenchmarkReferenceInvalid"; } }
export class AnalyticsValidationFailed extends Error { constructor(message: string) { super(message); this.name = "AnalyticsValidationFailed"; } }\n