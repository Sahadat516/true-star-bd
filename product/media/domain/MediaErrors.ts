export class MediaAlreadyExists extends Error { constructor(message: string) { super(message); this.name = "MediaAlreadyExists"; } }
export class DuplicateAssetReference extends Error { constructor(message: string) { super(message); this.name = "DuplicateAssetReference"; } }
export class InvalidMediaReference extends Error { constructor(message: string) { super(message); this.name = "InvalidMediaReference"; } }
export class InvalidDisplayOrder extends Error { constructor(message: string) { super(message); this.name = "InvalidDisplayOrder"; } }
export class PrimaryAssetConflict extends Error { constructor(message: string) { super(message); this.name = "PrimaryAssetConflict"; } }
export class MediaValidationFailed extends Error { constructor(message: string) { super(message); this.name = "MediaValidationFailed"; } }
export class LifecycleViolation extends Error { constructor(message: string) { super(message); this.name = "LifecycleViolation"; } }\n