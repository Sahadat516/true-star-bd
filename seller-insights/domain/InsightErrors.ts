export class InsightsAlreadyExists extends Error { constructor(message: string) { super(message); this.name = "InsightsAlreadyExists"; } }
export class DuplicateSnapshot extends Error { constructor(message: string) { super(message); this.name = "DuplicateSnapshot"; } }
export class InvalidMetric extends Error { constructor(message: string) { super(message); this.name = "InvalidMetric"; } }
export class InsightsValidationFailed extends Error { constructor(message: string) { super(message); this.name = "InsightsValidationFailed"; } }
export class SnapshotCorrupted extends Error { constructor(message: string) { super(message); this.name = "SnapshotCorrupted"; } }\n