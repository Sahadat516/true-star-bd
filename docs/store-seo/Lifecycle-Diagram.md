# SEO Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Active : CreateSeoProfile
    Active --> Active : UpdateSeoProfile (Version Increments)
    Active --> Archived : ArchiveSeoProfile
    Archived --> Active : RestoreSeoProfile
```

There is no `Draft` state. SEO profiles are either live (Active) or soft-deleted (Archived). Every update emits a new immutable version row to track metadata history.
