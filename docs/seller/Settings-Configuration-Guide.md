# Settings Configuration & Versioning Guide

## Settings Model Overview
Seller Settings handles platform-level business configuration.

```mermaid
classDiagram
    class SellerSettingsAggregate {
        +String sellerId
        +int version
        +Record settings
        +updateSettings(updates)
        +patchSettings(patch)
        +resetToDefaults()
    }

    class SellerSettingsHistory {
        +int version
        +Record previousValues
        +Record newValues
        +String actor
    }

    class SellerSettingItem {
        +String key
        +Any value
        +SettingsCategory category
    }

    SellerSettingsAggregate *-- SellerSettingsHistory
    SellerSettingsAggregate *-- SellerSettingItem
```

## Versioning & Optimistic Locking
1. Every time `updateSettings`, `patchSettings`, or `resetToDefaults` is called, the `version` integer is incremented by exactly `1`.
2. The Database Repository should utilize the `version` field to ensure that if Admin A and Admin B try to update the settings simultaneously, the second write fails with a concurrency exception.
3. The complete `previousValues` and `newValues` dictionary is snapshotted into `SellerSettingsHistory` alongside the exact actor/trace ID that caused the mutation.

## Category Constraints
Every setting MUST belong to an approved category.
- `BusinessProfile`: Public corporate information.
- `StoreConfiguration`: Hard limits (e.g. max_skus).
- `ContactConfiguration`: Support emails, phones.
- `LocalizationReference`: Timezone, base Currency.
- `SecurityConfiguration`: MFA toggles, session limits.
- `ComplianceReferences`: Tax IDs (usually protected/reserved keys).
