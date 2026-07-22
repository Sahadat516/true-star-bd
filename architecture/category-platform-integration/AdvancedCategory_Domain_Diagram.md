# Advanced Category Platform - Domain Map

```mermaid
classDiagram
  class CategoryPlatformAggregate
  class CategoryLocalizationAggregate
  class CategorySeoAggregate
  class ImportExportAggregate

  CategoryPlatformAggregate "1" --> "1" CategoryLocalizationAggregate : Translates
  CategoryPlatformAggregate "1" --> "1" CategorySeoAggregate : Optimizes
  ImportExportAggregate "*" --> "1" CategoryPlatformAggregate : Syncs
```\n