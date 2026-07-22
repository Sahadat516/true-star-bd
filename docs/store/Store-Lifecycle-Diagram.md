# Store Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Draft : StoreCreated
    Draft --> PendingActivation
    PendingActivation --> Active : StoreActivated
    PendingActivation --> Suspended
    
    Active --> Suspended
    Active --> Hidden
    Active --> Closed
    
    Hidden --> Active
    Suspended --> Active
    
    Closed --> Archived : StoreArchived
    Draft --> Archived
    
    Archived --> Draft : StoreRestored
```
