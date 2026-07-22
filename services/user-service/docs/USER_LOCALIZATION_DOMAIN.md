# User Localization Domain Foundation (Sprint 03.5.1)

## Architecture Decision Record (ADR)
* **Status**: Accepted
* **Context**: We need to standardize localization parameters (Timezones, Formatting, Calendars, RTL/LTR) for users to ensure uniform rendering across all regional tenants.
* **Decision**: We create an explicit `Localization` table with strongly typed relational structure and optimistic locking (`version`), decoupling this complexity from the generic User Profile or dynamic Preferences engine.

## Domain Model
```mermaid
erDiagram
    UserProfile ||--o| Localization : has
    Localization ||--o{ LocalizationAudit : tracks
    Localization {
        uuid id
        uuid userId
        string localeCode
        string languageCode
        string countryCode
        string timezoneCode
        string dateFormat
        string textDirection
        int version
    }
```
