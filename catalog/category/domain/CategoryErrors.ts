export class CategoryAlreadyExists extends Error { constructor(message: string) { super(message); this.name = "CategoryAlreadyExists"; } }
export class DuplicateCategorySlug extends Error { constructor(message: string) { super(message); this.name = "DuplicateCategorySlug"; } }
export class DuplicateCategoryPath extends Error { constructor(message: string) { super(message); this.name = "DuplicateCategoryPath"; } }
export class CircularHierarchyDetected extends Error { constructor(message: string) { super(message); this.name = "CircularHierarchyDetected"; } }
export class CategoryValidationFailed extends Error { constructor(message: string) { super(message); this.name = "CategoryValidationFailed"; } }
export class InvalidParentCategory extends Error { constructor(message: string) { super(message); this.name = "InvalidParentCategory"; } }\n