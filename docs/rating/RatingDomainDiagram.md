# Rating Domain Diagram
```mermaid
classDiagram
  class RatingAggregate {
    +RatingProfile profile
    +RatingDimension dimension
    +RatingLifecycle lifecycle
    +RatingVersion version
    +RatingConfiguration config
    +Number weightedScore
    +updateDimension()
    +archive()
    +restore()
  }
  
  class RatingDimension {
    +Number communication
    +Number delivery
    +Number productAccuracy
    +Number support
  }
  
  class RatingWeight {
    +Number communicationWeight
    +Number deliveryWeight
    +Number productAccuracyWeight
    +Number supportWeight
  }

  RatingAggregate --> RatingDimension
  RatingAggregate --> RatingWeight : via RatingConfiguration
```\n