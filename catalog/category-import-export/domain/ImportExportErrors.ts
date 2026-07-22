export class InvalidMappingProfile extends Error { constructor(message: string) { super(message); this.name = "InvalidMappingProfile"; } }
export class ImportValidationFailed extends Error { constructor(message: string) { super(message); this.name = "ImportValidationFailed"; } }
export class ExportValidationFailed extends Error { constructor(message: string) { super(message); this.name = "ExportValidationFailed"; } }
export class LifecycleViolation extends Error { constructor(message: string) { super(message); this.name = "LifecycleViolation"; } }\n