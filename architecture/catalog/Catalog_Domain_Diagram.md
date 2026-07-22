# Catalog Foundation - Domain Map

```mermaid
classDiagram
  class CatalogAggregate
  class CategoryAggregate
  class AttributeAggregate
  class TaxonomyAggregate

  CatalogAggregate "1" --> "*" CategoryAggregate : Context Boundary
  CategoryAggregate "1" --> "1" TaxonomyAggregate : Blueprint Mapping
  TaxonomyAggregate "*" --> "*" AttributeAggregate : Rule Templates
```\n