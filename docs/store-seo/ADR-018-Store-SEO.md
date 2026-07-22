# ADR 018: Store SEO & Discoverability

## Status
Accepted

## Context
A marketplace storefront requires complex metadata (Meta tags, OpenGraph for social sharing, Twitter Cards, JSON-LD Schema) to ensure discoverability. Directly dumping this payload into the core operational `StoreAggregate` pollutes its structure and increases locking contention.

## Decision
1. **Separation of Concerns**: Extracted SEO metadata into an independent `SeoAggregate`.
2. **Canonical Integrity**: `canonical_url` is enforced with a database-level `UNIQUE` constraint to prevent SEO self-cannibalization or spoofing between competing seller storefronts.
3. **Data Independence**: The backend domain purely stores the text strings and booleans (`index: true`). It does not generate `sitemap.xml` or HTML `<meta>` tags. The frontend framework (e.g., Next.js `generateMetadata`) consumes this payload natively.

## Consequences
- Requires frontend frameworks to parse `StructuredDataProfile` and `OpenGraphProfile` when rendering headers.
