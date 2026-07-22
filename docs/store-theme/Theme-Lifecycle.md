# Theme Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Draft : CreateTheme
    Draft --> Active : ActivateTheme
    
    Active --> Draft : Edit (Creates new Draft clone usually)
    Active --> Archived : (Auto-archived when another theme activates)
    
    Draft --> Archived : ArchiveTheme
    Archived --> Draft : RestoreTheme
```

A store can have infinite `Draft` or `Archived` themes (e.g. holding onto a "Christmas Theme" in Draft state), but the Database schema `idx_store_themes_active_store_id` explicitly enforces only **1 Active Theme** per store.
