# Media Domain Diagram
```mermaid
classDiagram
  class MediaAggregate {
    +MediaId id
    +String productId
    +String variantId
    +MediaCollection[] collections
    +MediaLifecycle lifecycle
    +MediaVersion version
  }
  
  class MediaCollection {
    +CollectionId id
    +String name
    +MediaReference[] references
  }
  
  class MediaReference {
    +MediaReferenceId id
    +MediaAsset asset
    +Number displayOrder
    +Boolean isPrimary
  }
  
  class MediaAsset {
    +AssetId id
    +String url
    +MediaType type
    +Checksum checksum
    +MediaMetadata metadata
  }

  MediaAggregate --> MediaCollection
  MediaCollection --> MediaReference
  MediaReference --> MediaAsset
```\n