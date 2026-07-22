# Technical Debt & Roadmap

## Known Limitations
1. **Store Limit**: `StoreEligibilityPolicy` currently hardcodes the limit to 1 active store per seller. Needs dynamic evaluation based on seller tier in V4.
2. **Read-Model**: Querying a full store profile currently requires 4 separate repository queries. We need CQRS read-models/caching for high-traffic public storefronts.
3. **Draft Themes**: We have limited validation on Draft themes until they go Active, which might confuse sellers.

## Deferred Work (Future Phases)
- **Image Processing**: Validating dimensions, optimizing WebP conversion, and scanning for inappropriate content on uploaded `LogoReference` / `BannerReference`.
- **Theme Marketplace**: Seeding default templates and layouts into the theme registry.
- **SEO Crawling**: Dynamic generation of `robots.txt` and `sitemap.xml` for active stores.
- **Watermarking**: Automated asset watermarking to protect proprietary brand photography.
