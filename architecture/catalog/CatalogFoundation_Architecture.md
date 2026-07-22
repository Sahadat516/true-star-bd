# Catalog Foundation - Architecture Update

**Version:** Release Candidate 1 (RC1)
**Date:** 2026-07-11

## Overview
The Catalog Foundation creates the blueprint for the entire product mapping structure. It encapsulates:
1. **Catalog Domain**: Global definition and lifecycle management.
2. **Category Domain**: Materialized Path infinite-depth hierarchy.
3. **Attribute Framework**: Strongly typed product metadata definitions.
4. **Taxonomy Domain**: Connects Categories to Attributes via Classification Rules, Constraints, and Synonyms.

## Integration Flow
```mermaid
flowchart TD
    Catalog[Global Catalog] --> Category[Category Tree]
    Category --> Taxonomy[Taxonomy Definition]
    Taxonomy --> Attribute[Attribute Templates]
    Taxonomy --> Constraints[Constraint Rules]
```

## Data Strategy
- Heavily utilizes PostgreSQL JSONB for flexible rules and metadata without risking complex schema drift.
- `ltree` (or conceptual string materialized path) prevents recursive N+1 joins for the Category Tree.
- GIN indexing natively ensures high performance text search on classification rules and synonyms.\n