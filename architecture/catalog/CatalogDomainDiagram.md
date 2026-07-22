# Catalog Domain Diagram
```mermaid
classDiagram
  class CatalogAggregate {
    +CatalogProfile profile
    +CatalogMetadata metadata
    +CatalogConfiguration config
    +CatalogLifecycle lifecycle
    +CatalogVersion version
    +updateConfiguration()
    +updateMetadata()
    +activate()
    +archive()
    +restore()
  }
```\n