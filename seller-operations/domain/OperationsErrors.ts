export class OperationsProfileAlreadyExists extends Error { constructor(message: string) { super(message); this.name = "OperationsProfileAlreadyExists"; } }
export class DuplicateWorkspace extends Error { constructor(message: string) { super(message); this.name = "DuplicateWorkspace"; } }
export class InvalidDashboardConfiguration extends Error { constructor(message: string) { super(message); this.name = "InvalidDashboardConfiguration"; } }
export class OperationsValidationFailed extends Error { constructor(message: string) { super(message); this.name = "OperationsValidationFailed"; } }
export class WorkspaceCorrupted extends Error { constructor(message: string) { super(message); this.name = "WorkspaceCorrupted"; } }\n