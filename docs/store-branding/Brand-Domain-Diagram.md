# Brand Domain Overview
```mermaid
classDiagram
    class StoreBrandAggregate {
        +String id
        +String storeId
        +StoreBrandProfile profile
        +Int currentVersion
    }
    class StoreBrandProfile {
        +String logoRef
        +String bannerRef
        +BrandPalette palette
        +BrandTypography typography
        +BrandAsset[] assets
    }
    StoreBrandAggregate *-- StoreBrandProfile
```
