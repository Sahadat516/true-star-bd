# Theme Domain Overview
```mermaid
classDiagram
    class ThemeAggregate {
        +String id
        +String storeId
        +ThemeProfile profile
        +ThemeState state
    }
    class ThemeProfile {
        +String themeRef
        +ThemeConfiguration configuration
    }
    class ThemeConfiguration {
        +ThemeToken[] tokens
        +ThemeVariable[] variables
        +ThemeLayout[] layouts
    }
    class ThemeToken {
        +String tokenRef
        +String value
    }
    class ThemeVariable {
        +String variableRef
        +String mappedToken
    }
    ThemeAggregate *-- ThemeProfile
    ThemeProfile *-- ThemeConfiguration
    ThemeConfiguration *-- ThemeToken
    ThemeConfiguration *-- ThemeVariable
```
