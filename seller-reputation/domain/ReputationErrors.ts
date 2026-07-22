export class ReputationAlreadyExists extends Error { constructor(message: string) { super(message); this.name = "ReputationAlreadyExists"; } }
export class DuplicateReputation extends Error { constructor(message: string) { super(message); this.name = "DuplicateReputation"; } }
export class InvalidScoreVersion extends Error { constructor(message: string) { super(message); this.name = "InvalidScoreVersion"; } }
export class SnapshotCorrupted extends Error { constructor(message: string) { super(message); this.name = "SnapshotCorrupted"; } }
export class ReputationValidationFailed extends Error { constructor(message: string) { super(message); this.name = "ReputationValidationFailed"; } }\n