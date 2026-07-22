# Localization Policy Engine (Sprint 03.5.4)

## Architecture Decision Record (ADR)
* **Status**: Accepted
* **Context**: Validation rules inside the Repository mix persistence concerns with business logic.
* **Decision**: We have extracted all validation, format checking, and resolution cascading into a dedicated `LocalizationPolicyEngine`. 

## Locale Resolution Flow
1. **User Preference**: Database `Localization` record for `userId`.
2. **Platform Default**: The standard locale configured for the running environment (Tenant defaults).
3. **Fallback Locale**: Hardcoded `en-US` / `UTC` via `FallbackLocaleResolver` to guarantee absolute safety if all upstream checks fail.

## Rule Registry & Conflicts
* If a User attempts to set `languageCode = 'ar'` but `textDirection = 'LTR'`, the `LocalizationValidationService` will strictly reject it with `InvalidLocalizationPolicyException` since Arabic is fundamentally Right-To-Left.
* Only explicitly whitelisted timezones and locales in `LocaleRuleRegistry` are permitted.
