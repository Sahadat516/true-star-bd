# SEO Domain Diagram
```mermaid
classDiagram
  class CategorySeoAggregate {
    +SeoProfile profile
    +SeoLifecycle lifecycle
    +SeoVersion version
  }
  
  class SeoProfile {
    +SeoMetadata metadata
    +CanonicalPolicy canonical
    +RobotsPolicy robots
    +OpenGraphProfile openGraph
    +TwitterCardProfile twitterCard
    +StructuredDataProfile[] structuredData
    +BreadcrumbProfile breadcrumb
    +HreflangProfile hreflang
  }

  CategorySeoAggregate --> SeoProfile
```\n