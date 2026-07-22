# Risk Register

1. **Risk: Global Slug Squatting**
   - **Impact**: High. Malicious sellers claim premium slugs (`/nike`, `/apple`).
   - **Mitigation**: `DuplicateStoreSlug` prevents physical duplicates, but a future "Reserved Slug Policy" is required to block known trademarks.
2. **Risk: Canonical URL Conflicts**
   - **Impact**: Medium. Sellers misconfigure Canonical URLs pointing to an external spam site, impacting Project Titan's domain authority.
   - **Mitigation**: Domain enforces `https://` prefix, but an allow-list or strictly structured canonical generator might be needed.
3. **Risk: UI Rendering Failures**
   - **Impact**: High. Headless theme tokens misconfigured, breaking frontend UI.
   - **Mitigation**: `ThemePolicy` enforces strict variable-to-token mapping validation.
4. **Risk: N+1 DB Reads on Storefront Render**
   - **Impact**: Medium. Fetching Store, Brand, Theme, and SEO requires 4 queries.
   - **Mitigation**: Implement Redis caching and Materialized Views ahead of heavy marketing pushes.
