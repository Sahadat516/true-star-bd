export class DashboardAlreadyExists extends Error { constructor(message: string) { super(message); this.name = "DashboardAlreadyExists"; } }
export class DuplicateWidget extends Error { constructor(message: string) { super(message); this.name = "DuplicateWidget"; } }
export class InvalidLayout extends Error { constructor(message: string) { super(message); this.name = "InvalidLayout"; } }
export class DashboardValidationFailed extends Error { constructor(message: string) { super(message); this.name = "DashboardValidationFailed"; } }
export class LayoutCorrupted extends Error { constructor(message: string) { super(message); this.name = "LayoutCorrupted"; } }\n