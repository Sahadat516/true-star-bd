# Activity Stream Diagram
```mermaid
classDiagram
  class ActivityAggregate {
    +SellerReference sellerReference
    +ActivityTimeline timeline
    +logActivity()
  }
  
  class ActivityTimeline {
    +ActivityEvent[] events
    +addEvent()
  }
  
  ActivityAggregate --> ActivityTimeline
```\n