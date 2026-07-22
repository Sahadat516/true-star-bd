# Localization Domain Diagram
```mermaid
classDiagram
  class CategoryLocalizationAggregate {
    +LocalizationId id
    +String categoryId
    +LocalizedCategory[] localizations
    +FallbackPolicy fallbackPolicy
    +LocalizationLifecycle lifecycle
    +LocalizationVersion version
  }
  
  class LocalizedCategory {
    +LocaleProfile locale
    +TranslationEntry translation
  }
  
  class FallbackPolicy {
    +String defaultLocale
    +Map fallbackMap
  }

  CategoryLocalizationAggregate --> LocalizedCategory
  CategoryLocalizationAggregate --> FallbackPolicy
```\n