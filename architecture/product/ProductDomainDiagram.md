# Product Domain Diagram
```mermaid
classDiagram
  class ProductAggregate {
    +ProductIdentity identity
    +String catalogId
    +String categoryId
    +ProductProfile profile
    +ProductMetadata metadata
    +ProductConfiguration configuration
    +ProductLifecycle lifecycle
    +ProductVersion version
  }
  
  class ProductIdentity {
    +ProductId id
    +String sellerId
    +ProductSku sku
    +ProductSlug slug
  }

  ProductAggregate --> ProductIdentity
```\n