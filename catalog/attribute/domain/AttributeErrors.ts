export class AttributeAlreadyExists extends Error { constructor(message: string) { super(message); this.name = "AttributeAlreadyExists"; } }
export class DuplicateAttributeCode extends Error { constructor(message: string) { super(message); this.name = "DuplicateAttributeCode"; } }
export class InvalidAttributeType extends Error { constructor(message: string) { super(message); this.name = "InvalidAttributeType"; } }
export class InvalidAttributeConfiguration extends Error { constructor(message: string) { super(message); this.name = "InvalidAttributeConfiguration"; } }
export class AttributeValidationFailed extends Error { constructor(message: string) { super(message); this.name = "AttributeValidationFailed"; } }\n