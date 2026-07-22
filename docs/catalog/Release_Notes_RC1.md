# Release Notes: RC1 (Sprint 05.1.5)

## Enhancements
- Fully integrated Catalog Foundation: Catalog, Categories, Attributes, and Taxonomy.
- Introduced strict constraint validation bridging attribute types with category mapping.
- Designed natively for Event-Sourcing with optimistic locking (`version`) across all aggregates.

## Known Limitations (Technical Debt)
- **AI Classification**: Metadata placeholders inserted. AI execution workflows are deferred.
- **Semantic Search**: Synonym and Canonical definitions are structured, but the search indexer synchronization is deferred.
- **Products**: No physical products or variants exist yet. This foundation serves exclusively as the structural schema.\n