# Reputation Platform - Domain Map

```mermaid
classDiagram
  class SellerReputationAggregate
  class RatingAggregate
  class ReviewAggregate
  class ModerationAggregate
  class AnalyticsAggregate

  SellerReputationAggregate --> RatingAggregate : consumes events
  SellerReputationAggregate --> ReviewAggregate : consumes events
  ReviewAggregate --> ModerationAggregate : triggers rules
  AnalyticsAggregate --> SellerReputationAggregate : snapshots metrics
```\n