export class VariantAlreadyExists extends Error { constructor(message: string) { super(message); this.name = "VariantAlreadyExists"; } }
export class DuplicateVariantSku extends Error { constructor(message: string) { super(message); this.name = "DuplicateVariantSku"; } }
export class DuplicateAttributeCombination extends Error { constructor(message: string) { super(message); this.name = "DuplicateAttributeCombination"; } }
export class InvalidAttributeSelection extends Error { constructor(message: string) { super(message); this.name = "InvalidAttributeSelection"; } }
export class VariantValidationFailed extends Error { constructor(message: string) { super(message); this.name = "VariantValidationFailed"; } }
export class LifecycleViolation extends Error { constructor(message: string) { super(message); this.name = "LifecycleViolation"; } }\n