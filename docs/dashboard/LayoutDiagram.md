# Dashboard Layout Lifecycle
```mermaid
stateDiagram-v2
    [*] --> DefaultLayout : Create Dashboard
    DefaultLayout --> CustomLayout : Update Layout (Drag/Drop)
    CustomLayout --> CustomLayout : Add/Remove Widget
    CustomLayout --> ARCHIVED : Archive Dashboard
```\n