# Brand Lifecycle

The branding lifecycle is extremely minimal. It does not go through `Draft` or `Pending` phases, as cosmetic changes are immediately applied to the storefront UI when saved.

```mermaid
stateDiagram-v2
    [*] --> Active : CreateBranding
    Active --> Active : UpdateBranding (Versions increment)
    Active --> Archived : ArchiveBranding
    Archived --> Active : RestoreBranding
```
