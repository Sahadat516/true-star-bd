# Operations Domain Diagram
```mermaid
classDiagram
  class OperationsAggregate {
    +OperationsProfile profile
    +WorkspaceConfiguration workspace
    +OperationsMetadata metadata
    +OperationsLifecycle lifecycle
    +OperationsVersion version
    +updateWorkspace()
    +archive()
  }
  
  class WorkspaceConfiguration {
    +DashboardConfiguration dashboard
    +String[] quickActions
  }
  
  class DashboardConfiguration {
    +WidgetConfiguration[] widgets
  }

  OperationsAggregate --> WorkspaceConfiguration
  WorkspaceConfiguration --> DashboardConfiguration
```\n