# Release Notes: RC2 (Sprint 05.2.5)

## Enhancements
- Fully integrated Advanced Category Platform (Governance, Localization, SEO, Import/Export).
- Native separation of operational concerns (publishing, translating) from the raw hierarchy (Phase 1).
- Immutable Audit logging and Optimistic Locking enabled across all 4 sub-domains.

## Known Limitations (Technical Debt)
- **AI Classification/Translation**: Placeholders exist, but AI endpoints are not wired.
- **Search Index Sync**: Localizations and SEO updates emit domain events, but Elastic/OpenSearch synchronization consumers are not yet built.
- **File Parsing**: Import/Export handles mappings and validation logic securely, but physical execution against CSV/Excel files is deferred to downstream adapters.\n