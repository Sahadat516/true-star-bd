export class CatalogAlreadyExists extends Error { constructor(message: string) { super(message); this.name = "CatalogAlreadyExists"; } }
export class DuplicateCatalog extends Error { constructor(message: string) { super(message); this.name = "DuplicateCatalog"; } }
export class InvalidCatalogConfiguration extends Error { constructor(message: string) { super(message); this.name = "InvalidCatalogConfiguration"; } }
export class CatalogValidationFailed extends Error { constructor(message: string) { super(message); this.name = "CatalogValidationFailed"; } }
export class CatalogLifecycleViolation extends Error { constructor(message: string) { super(message); this.name = "CatalogLifecycleViolation"; } }\n