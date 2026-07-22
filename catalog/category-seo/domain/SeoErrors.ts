export class SeoProfileAlreadyExists extends Error { constructor(message: string) { super(message); this.name = "SeoProfileAlreadyExists"; } }
export class DuplicateCanonicalUrl extends Error { constructor(message: string) { super(message); this.name = "DuplicateCanonicalUrl"; } }
export class InvalidSeoMetadata extends Error { constructor(message: string) { super(message); this.name = "InvalidSeoMetadata"; } }
export class SeoValidationFailed extends Error { constructor(message: string) { super(message); this.name = "SeoValidationFailed"; } }
export class InvalidStructuredData extends Error { constructor(message: string) { super(message); this.name = "InvalidStructuredData"; } }\n