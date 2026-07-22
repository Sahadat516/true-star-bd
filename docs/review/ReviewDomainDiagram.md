# Review Domain Diagram
```mermaid
classDiagram
  class ReviewAggregate {
    +ReviewProfile profile
    +ReviewContent content
    +ReviewMetadata metadata
    +ReviewLifecycle lifecycle
    +ReviewVersion version
    +updateContent()
    +addSellerReply()
    +report()
    +archive()
  }
```\n