# Product Platform - Architecture Update

**Version:** Release Candidate 3 (RC3)
**Date:** 2026-07-11

## Overview
The Product Platform encapsulates the Seller's business intent, mapping directly to the underlying Catalog Taxonomy. It is built as a suite of four decoupled bounded contexts:
1. **Product Foundation**: The core identity (SKU, Slug) and base configuration.
2. **Product Variant**: Specific physical or digital combinations (e.g., Size, Color) uniquely hashed to prevent duplicates.
3. **Product Media**: A decoupled media registry linking physical asset URLs and Contextual roles (Primary, Display Order) to a Product or Variant.
4. **Validation Engine**: A deterministic pipeline executing dynamic Rule Sets against product schemas to explicitly calculate `is_publish_ready`.

## Integration Flow
```mermaid
flowchart TD
    Product[Product Foundation] --> Variant[Variant Foundation]
    Product --> Media[Media Profiles]
    Variant --> Media
    Product --> Validation[Validation Engine]
```

## Data Strategy
- Strong decoupling: Each subdomain interacts exclusively via `product_id` or `variant_id`.
- PostgreSQL JSONB with GIN indexing used for configuration matrices, preventing relational row explosion.
- High-latency constraints are defended by extracting primary identifier keys (`sku`, `slug`, `combination_hash`, `is_publish_ready`) into standard indexed SQL columns.\n