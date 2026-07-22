# Product Platform - Domain Map

```mermaid
classDiagram
  class ProductAggregate
  class VariantAggregate
  class MediaAggregate
  class ValidationAggregate

  ProductAggregate "1" --> "*" VariantAggregate : Defines
  ProductAggregate "1" --> "1" MediaAggregate : Displays
  VariantAggregate "1" --> "1" MediaAggregate : Displays
  ProductAggregate "1" --> "1" ValidationAggregate : Verified By
```\n