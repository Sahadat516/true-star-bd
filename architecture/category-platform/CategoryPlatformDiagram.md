# Category Platform Domain Diagram
```mermaid
classDiagram
  class CategoryPlatformAggregate {
    +CategoryPlatformId id
    +String categoryId
    +CategoryGovernance governance
    +CategoryAdministration administration
    +CategoryLifecycle lifecycle
    +CategoryVersion version
    +updateGovernance()
    +publish()
    +archive()
  }
  
  class CategoryGovernance {
    +Boolean isRestricted
    +Boolean requiresApproval
    +String[] approvers
  }
  
  class CategoryAdministration {
    +String ownerId
    +String internalNotes
  }

  CategoryPlatformAggregate --> CategoryGovernance
  CategoryPlatformAggregate --> CategoryAdministration
```\n