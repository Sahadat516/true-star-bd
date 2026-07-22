# Dashboard Domain Diagram
```mermaid
classDiagram
  class DashboardAggregate {
    +DashboardProfile profile
    +DashboardLayout layout
    +DashboardMetadata metadata
    +DashboardLifecycle lifecycle
    +DashboardVersion version
    +updateLayout()
    +archive()
  }
  
  class DashboardLayout {
    +DashboardSection[] sections
    +String[] quickActions
  }
  
  class DashboardSection {
    +DashboardWidget[] widgets
    +Number orderIndex
  }
  
  class DashboardWidget {
    +WidgetId id
    +Boolean isPinned
    +Boolean isFavorite
    +Number positionX
    +Number positionY
  }

  DashboardAggregate --> DashboardLayout
  DashboardLayout --> DashboardSection
  DashboardSection --> DashboardWidget
```\n