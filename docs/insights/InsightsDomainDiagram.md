# Insights Domain Diagram
```mermaid
classDiagram
  class InsightsAggregate {
    +InsightsProfile profile
    +InsightMetric currentMetric
    +InsightSnapshot[] snapshots
    +InsightReport[] reports
    +RecommendationPlaceholder recommendations
    +InsightLifecycle lifecycle
    +InsightVersion version
    +generateSnapshot()
    +generateReport()
    +archive()
  }
```\n