# Store Foundation

## Domain Overview
```mermaid
classDiagram
    class StoreAggregate {
        +String id
        +String sellerId
        +StoreSlug slug
        +StoreProfile profile
        +StoreState state
        +activate()
        +archive()
    }
    class StoreProfile {
        +String name
        +String description
        +String type
    }
    class StoreVisibility {
        +Boolean isPublic
        +String[] regions
    }
    StoreAggregate *-- StoreProfile
    StoreAggregate *-- StoreVisibility
```
