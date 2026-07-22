export class TaxonomyAlreadyExists extends Error { constructor(message: string) { super(message); this.name = "TaxonomyAlreadyExists"; } }
export class DuplicateCanonicalName extends Error { constructor(message: string) { super(message); this.name = "DuplicateCanonicalName"; } }
export class DuplicateSynonym extends Error { constructor(message: string) { super(message); this.name = "DuplicateSynonym"; } }
export class InvalidClassificationRule extends Error { constructor(message: string) { super(message); this.name = "InvalidClassificationRule"; } }
export class TaxonomyValidationFailed extends Error { constructor(message: string) { super(message); this.name = "TaxonomyValidationFailed"; } }
export class ConstraintConflict extends Error { constructor(message: string) { super(message); this.name = "ConstraintConflict"; } }\n