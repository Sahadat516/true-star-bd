export class ProductAlreadyExists extends Error { constructor(message: string) { super(message); this.name = "ProductAlreadyExists"; } }
export class DuplicateSku extends Error { constructor(message: string) { super(message); this.name = "DuplicateSku"; } }
export class DuplicateSlug extends Error { constructor(message: string) { super(message); this.name = "DuplicateSlug"; } }
export class InvalidCatalogReference extends Error { constructor(message: string) { super(message); this.name = "InvalidCatalogReference"; } }
export class InvalidCategoryReference extends Error { constructor(message: string) { super(message); this.name = "InvalidCategoryReference"; } }
export class ProductValidationFailed extends Error { constructor(message: string) { super(message); this.name = "ProductValidationFailed"; } }
export class LifecycleViolation extends Error { constructor(message: string) { super(message); this.name = "LifecycleViolation"; } }\n