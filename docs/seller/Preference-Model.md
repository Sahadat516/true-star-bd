# Preference Model

## Aggregate Design

```mermaid
classDiagram
    class SellerPreferenceAggregate {
        +String id
        +String sellerId
        +int version
        +Record preferences
        +updatePreferences(updates, actor, trace)
        +resetToDefaults(actor, trace)
    }

    class SellerPreferenceHistory {
        +String id
        +int version
        +Record previousValues
        +Record newValues
        +Date timestamp
    }

    class SellerPreferenceItem {
        +String key
        +Any value
        +PreferenceCategory category
    }

    SellerPreferenceAggregate "1" *-- "many" SellerPreferenceHistory : tracks
    SellerPreferenceAggregate "1" *-- "many" SellerPreferenceItem : contains
```

## Category Layout
All preferences must fall into a domain category to allow granular retrieval (e.g., fetching only `OrderProcessing` preferences without fetching `StoreDisplay` configs).

- `Listing`: E.g., default inventory policy, default shipping origins.
- `OrderProcessing`: E.g., auto-accept orders, packing slip layouts.
- `Vacation`: E.g., vacation mode active, away message.
- `FeatureFlag`: E.g., beta UI access toggles.
- `AI`: E.g., enable automated customer support bot.
