# Store Platform Integration Report

## Aggregate Boundaries
The Store Platform consists of 4 distinct aggregates to prevent contention:
1. **StoreAggregate** (`store`): The operational foundation, holding identity and global slug.
2. **StoreBrandAggregate** (`store-branding`): Handles visual assets (logo, banner).
3. **ThemeAggregate** (`store-theme`): Headless token/variable mapping.
4. **SeoAggregate** (`store-seo`): Handles `<head>` metadata and canonical mapping.

## Consistency Review
All four aggregates enforce uniqueness at the database level where appropriate:
- `stores` → `UNIQUE(slug)`
- `store_branding` → `UNIQUE(store_id)`
- `store_themes` → `UNIQUE(store_id) WHERE state='Active'`
- `store_seo_profiles` → `UNIQUE(canonical_url)`

## API & Event Alignments
Each aggregate publishes independent versioned domain events (`StoreActivated`, `BrandUpdated`, `ThemeVersionChanged`, `SeoProfileUpdated`). No distributed transactions are strictly required for creation, as a seller can create a Store and then populate Brand/Theme/SEO asynchronously.

## Optimization Strategy
To serve the frontend quickly without N+1 queries, Phase 4 should consider an Event Handler that listens to all four Aggregates' domain events and builds a Materialized View (or Cache entry) in Redis mapping `StoreSlug -> Complete Frontend Payload`.
