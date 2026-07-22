# Reputation Domain Diagram
```mermaid
classDiagram
  class ReputationAggregate {
    +ReputationProfile profile
    +TrustScore trustScore
    +ReputationLifecycle lifecycle
    +ReputationMetadata metadata
    +ReputationVersion version
    +updateScore()
    +archive()
    +restore()
  }
  
  class ReputationProfile {
    +ReputationId id
    +String sellerId
    +String storeId
  }
  
  class TrustScore {
    +TrustScoreId id
    +Number score
    +Date calculatedAt
  }
  
  ReputationAggregate --> ReputationProfile
  ReputationAggregate --> TrustScore
```\n