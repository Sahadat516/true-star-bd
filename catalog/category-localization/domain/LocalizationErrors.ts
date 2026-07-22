export class LocalizationAlreadyExists extends Error { constructor(message: string) { super(message); this.name = "LocalizationAlreadyExists"; } }
export class DuplicateLocale extends Error { constructor(message: string) { super(message); this.name = "DuplicateLocale"; } }
export class InvalidFallbackChain extends Error { constructor(message: string) { super(message); this.name = "InvalidFallbackChain"; } }
export class LocalizationValidationFailed extends Error { constructor(message: string) { super(message); this.name = "LocalizationValidationFailed"; } }
export class DuplicateLocalizedSlug extends Error { constructor(message: string) { super(message); this.name = "DuplicateLocalizedSlug"; } }\n