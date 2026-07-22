export class CategoryGovernanceViolation extends Error { constructor(message: string) { super(message); this.name = "CategoryGovernanceViolation"; } }
export class InvalidPublicationState extends Error { constructor(message: string) { super(message); this.name = "InvalidPublicationState"; } }
export class CategoryPlatformValidationFailed extends Error { constructor(message: string) { super(message); this.name = "CategoryPlatformValidationFailed"; } }
export class DuplicatePlatform extends Error { constructor(message: string) { super(message); this.name = "DuplicatePlatform"; } }\n