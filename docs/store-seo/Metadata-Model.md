# Metadata Model

This aggregate controls the entire head block of the storefront.

1. **SeoMetadata**: Limits Titles to <60 chars and Descriptions to <160 chars for optimal Google rendering.
2. **CanonicalUrl**: Enforces strict `https://` prefix to prevent duplicate content penalties.
3. **RobotsPolicy**: Allows a store to optionally set `index: false` if they want to hide a seasonal store.
4. **StructuredDataProfile**: Points to an abstracted Schema.org definition reference (like `Store` or `Organization`).
