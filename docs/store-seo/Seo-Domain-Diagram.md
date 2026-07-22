# SEO Domain Overview
```mermaid
classDiagram
    class SeoAggregate {
        +String id
        +String storeId
        +SeoProfile profile
        +Int currentVersion
    }
    class SeoProfile {
        +SeoMetadata metadata
        +CanonicalUrl canonicalUrl
        +RobotsPolicy robots
        +OpenGraphProfile openGraph
        +TwitterCardProfile twitterCard
    }
    SeoAggregate *-- SeoProfile
```
