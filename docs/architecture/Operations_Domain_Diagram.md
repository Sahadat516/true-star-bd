# Operations Platform - Domain Map

```mermaid
classDiagram
  class OperationsAggregate
  class DashboardAggregate
  class NotificationAggregate
  class ActivityAggregate
  class InsightsAggregate

  OperationsAggregate --> DashboardAggregate : defaults
  ActivityAggregate --> NotificationAggregate : triggers
  InsightsAggregate --> DashboardAggregate : supplies widget data
```\n