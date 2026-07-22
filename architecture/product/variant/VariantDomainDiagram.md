# Variant Domain Diagram
```mermaid
classDiagram
  class VariantAggregate {
    +VariantIdentity identity
    +VariantAttributeSelection[] selections
    +VariantProfile profile
    +VariantConfiguration configuration
    +VariantLifecycle lifecycle
    +VariantVersion version
  }
  
  class VariantIdentity {
    +VariantId id
    +String productId
    +VariantSku sku
    +VariantCombinationHash combinationHash
  }

  VariantAggregate --> VariantIdentity
  VariantAggregate --> VariantAttributeSelection
```\n